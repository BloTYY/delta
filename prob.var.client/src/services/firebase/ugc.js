import { db } from '../../firebase';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  getDoc,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  increment,
} from 'firebase/firestore';

const ts = (v) => (v?.toDate?.()?.toISOString?.() ?? v);

function resizeImageToBase64(file, maxSize = 1280, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Не удалось загрузить изображение'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Не удалось обработать изображение'));
        ctx.drawImage(img, 0, 0, w, h);
        const base64 = canvas.toDataURL('image/jpeg', quality);
        resolve(base64);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

// ===================== Публичные функции =====================

export async function getUgcPosts(page = 1, pageSize = 20) {
  // Используем isApproved (все одобренные посты имеют это поле —
  // как старые, так и новые, т.к. moderateUgcPost выставляет оба флага)
  const q = query(
    collection(db, 'ugcPosts'),
    where('isApproved', '==', true),
    orderBy('createdAt', 'desc'),
    limit(pageSize * page)
  );
  const snap = await getDocs(q);
  const list = [];
  snap.forEach((d) => {
    const data = d.data();
    list.push({
      id: d.id,
      ...data,
      createdAt: ts(data.createdAt),
    });
  });
  const start = (page - 1) * pageSize;
  return list.slice(start, start + pageSize);
}

export async function toggleLike(postId, userId) {
  const likeRef = doc(db, 'ugcPosts', postId, 'likes', userId);
  const likeSnap = await getDoc(likeRef);
  const postRef = doc(db, 'ugcPosts', postId);
  if (likeSnap.exists()) {
    await deleteDoc(likeRef);
    await updateDoc(postRef, { likesCount: increment(-1) });
    return { liked: false };
  } else {
    await setDoc(likeRef, { userId, createdAt: serverTimestamp() });
    await updateDoc(postRef, { likesCount: increment(1) });
    return { liked: true };
  }
}

export async function getUserLikedPost(postId, userId) {
  const likeSnap = await getDoc(doc(db, 'ugcPosts', postId, 'likes', userId));
  return likeSnap.exists();
}

export async function getComments(postId) {
  const snap = await getDocs(
    query(
      collection(db, 'ugcPosts', postId, 'comments'),
      orderBy('createdAt', 'desc')
    )
  );
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: ts(d.data().createdAt),
  }));
}

export async function addComment(postId, userId, userDisplayName, text) {
  const commentsRef = collection(db, 'ugcPosts', postId, 'comments');
  await addDoc(commentsRef, {
    userId,
    userDisplayName: userDisplayName ?? null,
    text,
    createdAt: serverTimestamp(),
  });
  const postRef = doc(db, 'ugcPosts', postId);
  await updateDoc(postRef, { commentsCount: increment(1) });
}

export async function createUgcPost({ userId, userDisplayName, caption, file, tags = [] }) {
  if (!file || !userId) throw new Error('File and userId are required');

  // Сжимаем и конвертируем в base64 (Firestore ограничение ~1MB на документ)
  const imageUrl = await resizeImageToBase64(file, 1280, 0.85);
  if (imageUrl.length > 900_000) {
    throw new Error('Изображение слишком большое после сжатия. Попробуйте другое фото.');
  }

  const postRef = await addDoc(collection(db, 'ugcPosts'), {
    userId,
    userDisplayName: userDisplayName ?? null,
    caption: caption?.trim() || '',
    imageUrl,
    tags: Array.isArray(tags) ? tags.filter(Boolean) : [],
    likesCount: 0,
    commentsCount: 0,
    moderationStatus: 'pending',
    createdAt: serverTimestamp(),
  });

  return { id: postRef.id, imageUrl };
}

// ===================== Admin функции =====================

export async function getAllUgcPosts({ status = 'all', page = 1, pageSize = 24 }) {
  let q;
  const baseConstraints = [orderBy('createdAt', 'desc'), limit(pageSize * page)];

  if (status === 'all') {
    // Fallback: если документы старые и без moderationStatus — они считаются pending
    q = query(collection(db, 'ugcPosts'), ...baseConstraints);
  } else {
    q = query(collection(db, 'ugcPosts'), where('moderationStatus', '==', status), ...baseConstraints);
  }

  const snap = await getDocs(q);
  const list = [];
  snap.forEach((d) => {
    const data = d.data();
    // Миграция на лету для старых постов без moderationStatus
    const moderationStatus = data.moderationStatus ?? (data.isApproved === true ? 'approved' : 'pending');
    list.push({
      id: d.id,
      ...data,
      moderationStatus,
      createdAt: ts(data.createdAt),
      approvedAt: ts(data.approvedAt),
      rejectedAt: ts(data.rejectedAt),
    });
  });

  // Клиентская фильтрация по статусу для 'all', чтобы учесть старые посты
  const result = status === 'all'
    ? list.filter((p) => {
        if (status === 'all') return true;
        return p.moderationStatus === status;
      })
    : list;

  const start = (page - 1) * pageSize;
  return result.slice(start, start + pageSize);
}

export async function moderateUgcPost(postId, action) {
  const postRef = doc(db, 'ugcPosts', postId);
  if (action === 'approve') {
    await updateDoc(postRef, {
      moderationStatus: 'approved',
      isApproved: true,
      approvedAt: serverTimestamp(),
      rejectedAt: null,
    });
  } else if (action === 'reject') {
    await updateDoc(postRef, {
      moderationStatus: 'rejected',
      isApproved: false,
      rejectedAt: serverTimestamp(),
      approvedAt: null,
    });
  } else {
    throw new Error('Invalid moderation action');
  }
}

export async function deleteUgcPost(postId) {
  // Удаляем лайки
  const likesSnap = await getDocs(collection(db, 'ugcPosts', postId, 'likes'));
  const deleteLikes = likesSnap.docs.map((d) => deleteDoc(d.ref));

  // Удаляем комментарии
  const commentsSnap = await getDocs(collection(db, 'ugcPosts', postId, 'comments'));
  const deleteComments = commentsSnap.docs.map((d) => deleteDoc(d.ref));

  await Promise.all([...deleteLikes, ...deleteComments]);

  // Удаляем сам пост
  await deleteDoc(doc(db, 'ugcPosts', postId));
}

export async function deleteComment(postId, commentId) {
  await deleteDoc(doc(db, 'ugcPosts', postId, 'comments', commentId));
  const postRef = doc(db, 'ugcPosts', postId);
  await updateDoc(postRef, { commentsCount: increment(-1) });
}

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

export async function getUgcPosts(page = 1, pageSize = 20) {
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

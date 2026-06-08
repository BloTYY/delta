import { db } from '../../firebase';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';

const ts = (v) => (v?.toDate?.()?.toISOString?.() ?? v);

function mapBlogPostDoc(d) {
  const data = d.data();
  return {
    id: d.id,
    ...data,
    image: data.imageUrl,
    date: data.publishedAt ? new Date(data.publishedAt.toDate()).toLocaleDateString('ru-RU') : '',
    excerpt: data.excerpt ?? '',
    category: data.category ?? '',
    createdAt: ts(data.createdAt),
    publishedAt: ts(data.publishedAt),
    updatedAt: ts(data.updatedAt),
  };
}

export const BLOG_PAGE_SIZE = 10;

// ===================== Публичные функции =====================

export async function getPublishedBlogPosts(limitCount = 50) {
  const snap = await getDocs(
    query(
      collection(db, 'blogPosts'),
      where('isPublished', '==', true),
      orderBy('publishedAt', 'desc'),
      limit(limitCount)
    )
  );
  return snap.docs.map(mapBlogPostDoc);
}

export async function getPublishedBlogPostsPage(pageSize = BLOG_PAGE_SIZE, cursorDoc = null) {
  const parts = [where('isPublished', '==', true), orderBy('publishedAt', 'desc')];
  if (cursorDoc) parts.push(startAfter(cursorDoc));
  parts.push(limit(pageSize));
  const snap = await getDocs(query(collection(db, 'blogPosts'), ...parts));
  const items = snap.docs.map(mapBlogPostDoc);
  const lastDoc = snap.docs.length ? snap.docs[snap.docs.length - 1] : null;
  return { items, lastDoc, hasMore: snap.docs.length === pageSize };
}

export async function getBlogPostById(id) {
  const d = await getDoc(doc(db, 'blogPosts', id));
  if (!d.exists()) return null;
  const data = d.data();
  return {
    id: d.id,
    ...data,
    publishedAt: ts(data.publishedAt),
  };
}

// ===================== Admin функции =====================

export async function createBlogPost({
  title,
  category,
  excerpt,
  content,
  imageUrl,
  isPublished = false,
}) {
  const now = serverTimestamp();
  const data = {
    title: title?.trim() || '',
    category: category?.trim() || '',
    excerpt: excerpt?.trim() || '',
    content: content?.trim() || '',
    imageUrl: imageUrl || '',
    isPublished: Boolean(isPublished),
    createdAt: now,
    updatedAt: now,
  };
  if (isPublished) {
    data.publishedAt = now;
  }
  const ref = await addDoc(collection(db, 'blogPosts'), data);
  return { id: ref.id, ...data };
}

export async function updateBlogPost(id, updates) {
  const ref = doc(db, 'blogPosts', id);
  const payload = {
    ...updates,
    updatedAt: serverTimestamp(),
  };
  if (updates.isPublished === true && !updates.publishedAt) {
    payload.publishedAt = serverTimestamp();
  }
  if (updates.isPublished === false) {
    payload.publishedAt = null;
  }
  await updateDoc(ref, payload);
}

export async function deleteBlogPost(id) {
  await deleteDoc(doc(db, 'blogPosts', id));
}

export async function toggleBlogPostPublish(id, currentIsPublished) {
  const ref = doc(db, 'blogPosts', id);
  if (!currentIsPublished) {
    await updateDoc(ref, {
      isPublished: true,
      publishedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    await updateDoc(ref, {
      isPublished: false,
      publishedAt: null,
      updatedAt: serverTimestamp(),
    });
  }
}

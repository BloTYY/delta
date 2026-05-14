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

/**
 * @param {number} pageSize
 * @param {import('firebase/firestore').QueryDocumentSnapshot | null} cursorDoc
 */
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

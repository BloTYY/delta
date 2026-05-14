import { db } from '../../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

const ts = (v) => (v?.toDate?.()?.toISOString?.() ?? v);

function sortByOrderIndex(items) {
  return [...items].sort(
    (a, b) => (Number(a.orderIndex) || 999) - (Number(b.orderIndex) || 999)
  );
}

/** Размер страницы для списков раздела «О компании» */
export const INFO_PAGE_SIZE = 10;

/** Без orderBy в Firestore — не требует составного индекса isActive + orderIndex */
export async function getTeamMembers() {
  const snap = await getDocs(
    query(collection(db, 'teamMembers'), where('isActive', '==', true))
  );
  const list = snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) }));
  return sortByOrderIndex(list);
}

/**
 * Постранично в памяти (один запрос к Firestore) — индексы для orderIndex не нужны.
 * @param {number} pageSize
 * @param {number} pageIndex с нуля
 */
export async function getTeamMembersPage(pageSize = INFO_PAGE_SIZE, pageIndex = 0) {
  const all = await getTeamMembers();
  const start = pageIndex * pageSize;
  const slice = all.slice(start, start + pageSize);
  return {
    items: slice,
    hasMore: start + pageSize < all.length,
    nextPageIndex: pageIndex + 1,
  };
}

export async function getCertificates() {
  const snap = await getDocs(
    query(collection(db, 'certificates'), where('isActive', '==', true))
  );
  const list = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    issueDate: ts(d.data().issueDate),
    expiryDate: ts(d.data().expiryDate),
    createdAt: ts(d.data().createdAt),
  }));
  return sortByOrderIndex(list);
}

export async function getCertificatesPage(pageSize = INFO_PAGE_SIZE, pageIndex = 0) {
  const all = await getCertificates();
  const start = pageIndex * pageSize;
  const slice = all.slice(start, start + pageSize);
  return {
    items: slice,
    hasMore: start + pageSize < all.length,
    nextPageIndex: pageIndex + 1,
  };
}

export async function getCareers() {
  const snap = await getDocs(query(collection(db, 'careers'), where('isActive', '==', true)));
  const list = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    applicationDeadline: ts(d.data().applicationDeadline),
    createdAt: ts(d.data().createdAt),
    updatedAt: ts(d.data().updatedAt),
  }));
  list.sort((a, b) => String(a.id).localeCompare(String(b.id), 'ru'));
  return list;
}

export async function getCareersPage(pageSize = INFO_PAGE_SIZE, pageIndex = 0) {
  const all = await getCareers();
  const start = pageIndex * pageSize;
  const slice = all.slice(start, start + pageSize);
  return {
    items: slice,
    hasMore: start + pageSize < all.length,
    nextPageIndex: pageIndex + 1,
  };
}

export async function getPartnerships() {
  const snap = await getDocs(
    query(collection(db, 'partnerships'), where('isActive', '==', true))
  );
  const list = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: ts(d.data().createdAt),
    updatedAt: ts(d.data().updatedAt),
  }));
  return sortByOrderIndex(list);
}

export async function getPartnershipsPage(pageSize = INFO_PAGE_SIZE, pageIndex = 0) {
  const all = await getPartnerships();
  const start = pageIndex * pageSize;
  const slice = all.slice(start, start + pageSize);
  return {
    items: slice,
    hasMore: start + pageSize < all.length,
    nextPageIndex: pageIndex + 1,
  };
}

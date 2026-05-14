import { db } from '../../firebase';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
} from 'firebase/firestore';

const ts = (v) => (v?.toDate?.()?.toISOString?.() ?? v);

export async function getActiveContests() {
  const now = new Date();
  const snap = await getDocs(
    query(
      collection(db, 'contests'),
      where('isActive', '==', true),
      where('endDate', '>=', now),
      orderBy('endDate')
    )
  );
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    startDate: ts(d.data().startDate),
    endDate: ts(d.data().endDate),
    createdAt: ts(d.data().createdAt),
  }));
}

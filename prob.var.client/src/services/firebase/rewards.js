import { db } from '../../firebase';
import {
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';

const ts = (v) => (v?.toDate?.()?.toISOString?.() ?? v);

export async function getRewards() {
  const snap = await getDocs(
    query(
      collection(db, 'rewards'),
      where('isActive', '==', true)
    )
  );
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: ts(d.data().createdAt),
  }));
}

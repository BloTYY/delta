import { db } from '../../firebase';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
} from 'firebase/firestore';

const now = () => new Date();

const toPromotion = (id, data) => {
  if (!data) return null;
  return {
    id,
    ...data,
    startDate: data.startDate?.toDate?.()?.toISOString?.(),
    endDate: data.endDate?.toDate?.()?.toISOString?.(),
    createdAt: data.createdAt?.toDate?.()?.toISOString?.(),
    updatedAt: data.updatedAt?.toDate?.()?.toISOString?.(),
  };
};

export async function getActivePromotions() {
  const q = query(
    collection(db, 'promotions'),
    where('isActive', '==', true),
    where('endDate', '>=', now()),
    orderBy('endDate')
  );
  const snap = await getDocs(q);
  const list = [];
  snap.forEach((d) => {
    const data = d.data();
    if (data.startDate?.toDate?.() <= now()) list.push(toPromotion(d.id, data));
  });
  return list;
}

export async function getProductOfMonth() {
  const productsSnap = await getDocs(
    query(
      collection(db, 'products'),
      where('isProductOfMonth', '==', true),
      where('isAvailable', '==', true)
    )
  );
  if (productsSnap.empty) return null;
  const d = productsSnap.docs[0];
  return { id: d.id, ...d.data() };
}

export async function getSuperDiscounts() {
  const productsSnap = await getDocs(
    query(
      collection(db, 'products'),
      where('isSuperDiscount', '==', true),
      where('isAvailable', '==', true)
    )
  );
  const list = [];
  productsSnap.forEach((d) => list.push({ id: d.id, ...d.data() }));
  return list;
}

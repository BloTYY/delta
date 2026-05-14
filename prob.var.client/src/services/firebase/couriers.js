import { db } from '../../firebase';
import { getDoc, doc } from 'firebase/firestore';

const ts = (v) => (v?.toDate?.()?.toISOString?.() ?? v);
const toNum = (v) => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string') {
    const n = Number(String(v).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

export async function getCourierById(id) {
  if (!id) return null;
  const d = await getDoc(doc(db, 'couriers', id));
  if (!d.exists()) return null;
  const data = d.data();
  return {
    id: d.id,
    ...data,
    currentLatitude: toNum(data.currentLatitude ?? data.latitude ?? data.lat),
    currentLongitude: toNum(data.currentLongitude ?? data.longitude ?? data.lng),
    currentLocation: data.currentLocation ?? data.address ?? null,
    fullName: data.fullName ?? data.name ?? data.login ?? null,
    lastUpdatedAt: ts(data.lastUpdatedAt),
  };
}


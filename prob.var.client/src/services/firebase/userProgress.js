import { db } from '../../firebase';
import { getDoc, setDoc, doc, serverTimestamp } from 'firebase/firestore';

const ts = (v) => (v?.toDate?.()?.toISOString?.() ?? v);

const defaultProgress = {
  totalPoints: 0,
  currentLevel: 1,
  pointsToNextLevel: 100,
  ordersCount: 0,
  totalSpent: 0,
  lastUpdatedAt: null,
};

export async function getUserProgress(uid) {
  const d = await getDoc(doc(db, 'userProgress', uid));
  if (!d.exists()) return { ...defaultProgress, progressPercent: 0 };
  const data = d.data();
  const lastUpdatedAt = ts(data.lastUpdatedAt);
  const points = data.totalPoints ?? 0;
  const toNext = data.pointsToNextLevel ?? 100;
  const progressPercent = toNext > 0 ? Math.min(100, (points / toNext) * 100) : 0;
  return {
    ...defaultProgress,
    ...data,
    lastUpdatedAt,
    progressPercent,
  };
}

export async function setUserProgress(uid, data) {
  await setDoc(
    doc(db, 'userProgress', uid),
    { ...data, lastUpdatedAt: serverTimestamp() },
    { merge: true }
  );
}

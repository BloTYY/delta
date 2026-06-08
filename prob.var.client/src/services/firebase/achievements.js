import { db } from '../../firebase';
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
} from 'firebase/firestore';

const ts = (v) => (v?.toDate?.()?.toISOString?.() ?? v);

export async function getUserAchievements(userId) {
  const snap = await getDocs(
    query(
      collection(db, 'userAchievements'),
      where('userId', '==', userId)
    )
  );
  const userAchievementIds = snap.docs.map((d) => d.data().achievementId);
  if (userAchievementIds.length === 0) return [];
  const result = [];
  for (const ua of snap.docs) {
    const data = ua.data();
    const achSnap = await getDoc(doc(db, 'achievements', data.achievementId));
    if (achSnap.exists()) {
      result.push({
        id: ua.id,
        ...achSnap.data(),
        achievementId: achSnap.id,
        unlockedAt: ts(data.unlockedAt),
      });
    }
  }
  result.sort((a, b) => new Date(b.unlockedAt) - new Date(a.unlockedAt));
  return result;
}

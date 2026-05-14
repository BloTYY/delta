import { db } from '../../firebase';
import { getDoc, setDoc, doc, serverTimestamp } from 'firebase/firestore';

const ts = (v) => (v?.toDate?.()?.toISOString?.() ?? v);

export async function getUserProfile(uid) {
  const d = await getDoc(doc(db, 'users', uid));
  if (!d.exists()) return null;
  const data = d.data();
  return {
    id: d.id,
    ...data,
    createdAt: ts(data.createdAt),
    lastLoginAt: ts(data.lastLoginAt),
  };
}

export async function createUserProfile(uid, { email, firstName, lastName }) {
  await setDoc(doc(db, 'users', uid), {
    email: email ?? '',
    firstName: firstName ?? null,
    lastName: lastName ?? null,
    role: 'user',
    isActive: true,
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  });
}

export async function updateUserProfile(uid, data) {
  const ref = doc(db, 'users', uid);
  const { createdAt: _createdAt, lastLoginAt: _lastLoginAt, ...rest } = data;
  await setDoc(ref, { ...rest, lastLoginAt: serverTimestamp() }, { merge: true });
}

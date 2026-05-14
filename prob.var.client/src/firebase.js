import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyDQF4Gj2hkCvxXJafj4oLj_b54y2Q3GAz8',
  authDomain: 'delta-b16c5.firebaseapp.com',
  projectId: 'delta-b16c5',
  // For Firebase Web SDK uploads, use the bucket name in appspot.com format.
  storageBucket: 'delta-b16c5.appspot.com',
  messagingSenderId: '133683424286',
  appId: '1:133683424286:web:d3b2d778d5ac77a954920f',
  measurementId: 'G-V4L287LHZX',
};

export const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export { analytics };

import { db } from '../../firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

export async function createSupportRequest(uid, { message, orderNumber }) {
  const trimmedMessage = String(message || '').trim();
  if (!trimmedMessage) {
    throw new Error('Текст обращения не может быть пустым');
  }

  await addDoc(collection(db, 'supportRequests'), {
    userId: uid,
    orderNumber: orderNumber ? String(orderNumber) : null,
    message: trimmedMessage,
    status: 'new',
    createdAt: serverTimestamp(),
  });
}


import { db } from '../../firebase';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  getDoc,
  getCountFromServer,
  doc,
  writeBatch,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

const ts = (v) => (v?.toDate?.()?.toISOString?.() ?? v);

export async function createOrder(userId, {
  items,
  deliveryAddress,
  deliveryCity,
  deliveryPostalCode,
  paymentMethod,
  deliveryLatitude,
  deliveryLongitude,
}) {
  const orderNumber = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const orderRef = doc(collection(db, 'orders'));

  let totalAmount = 0;
  const itemsWithPrices = [];
  const stockUpdates = [];
  for (const it of items) {
    const productRef = doc(db, 'products', it.productId);
    const productSnap = await getDoc(productRef);
    const product = productSnap.data();
    const currentStock = product?.stockQuantity ?? 0;
    const price = Number(product?.price) || 0;
    const discountPrice = product?.discountPrice != null ? Number(product.discountPrice) : null;
    const unitPrice =
      discountPrice != null && !Number.isNaN(discountPrice) && discountPrice > 0 && discountPrice < price
        ? discountPrice
        : price;
    const qty = Math.max(1, parseInt(it.quantity, 10) || 1);

    if (currentStock < qty) {
      throw new Error(`Недостаточно товара "${product?.name ?? 'Неизвестный товар'}" на складе. Доступно: ${currentStock} шт.`);
    }

    const totalPrice = Math.round(unitPrice * qty * 100) / 100;
    totalAmount += totalPrice;
    itemsWithPrices.push({
      productId: it.productId,
      productName: product?.name ?? '',
      quantity: qty,
      unitPrice,
      totalPrice,
    });
    stockUpdates.push({ ref: productRef, newStock: Math.max(0, currentStock - qty) });
  }
  totalAmount = Math.round(totalAmount * 100) / 100;

  // Сначала создаём документ заказа — тогда правила для подколлекции items увидят order и разрешат запись
  const orderPayload = {
    orderNumber,
    userId,
    totalAmount,
    itemsCount: itemsWithPrices.length,
    discountAmount: 0,
    status: 'Pending',
    paymentStatus: 'Pending',
    paymentMethod: paymentMethod || 'card',
    deliveryAddress: deliveryAddress ?? '',
    deliveryCity: deliveryCity ?? '',
    deliveryPostalCode: deliveryPostalCode ?? '',
    trackingNumber: null,
    createdAt: serverTimestamp(),
    shippedAt: null,
    deliveredAt: null,
  };
  if (
    typeof deliveryLatitude === 'number' &&
    Number.isFinite(deliveryLatitude) &&
    typeof deliveryLongitude === 'number' &&
    Number.isFinite(deliveryLongitude)
  ) {
    orderPayload.deliveryLatitude = deliveryLatitude;
    orderPayload.deliveryLongitude = deliveryLongitude;
  }
  await setDoc(orderRef, orderPayload);

  // Затем пишем позиции заказа (после коммита order правило get(orders/orderId).userId сработает)
  const itemsColRef = collection(db, 'orders', orderRef.id, 'items');
  const batch = writeBatch(db);
  itemsWithPrices.forEach((it) => {
    batch.set(doc(itemsColRef), it);
  });
  await batch.commit();

  // Уменьшаем остатки на складе
  const stockBatch = writeBatch(db);
  stockUpdates.forEach(({ ref, newStock }) => {
    stockBatch.update(ref, { stockQuantity: newStock });
  });
  await stockBatch.commit();

  return { orderId: orderRef.id, orderNumber };
}

export async function getOrdersByUser(userId, { page = 1, pageSize = 10 } = {}) {
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(page * pageSize)
  );
  const snap = await getDocs(q);
  const start = (page - 1) * pageSize;
  const docs = snap.docs.slice(start, start + pageSize);

  return docs.map((d) => ({
    id: d.id,
    ...d.data(),
    itemsCount: d.data().itemsCount ?? 0,
    createdAt: ts(d.data().createdAt),
    shippedAt: ts(d.data().shippedAt),
    deliveredAt: ts(d.data().deliveredAt),
  }));
}

export async function getOrdersCountByUser(userId) {
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', userId)
  );
  const snap = await getCountFromServer(q);
  return snap.data().count;
}

export async function getOrderById(orderId, userId, { isAdmin } = {}) {
  const orderSnap = await getDoc(doc(db, 'orders', orderId));
  if (!orderSnap.exists()) return null;
  const data = orderSnap.data();
  if (!isAdmin && data.userId !== userId) return null;
  const itemsSnap = await getDocs(collection(db, 'orders', orderId, 'items'));
  const items = itemsSnap.docs.map((dd) => ({
    id: dd.id,
    product: { name: dd.data().productName },
    quantity: dd.data().quantity,
    totalPrice: dd.data().totalPrice,
  }));
  return {
    id: orderSnap.id,
    ...data,
    createdAt: ts(data.createdAt),
    shippedAt: ts(data.shippedAt),
    deliveredAt: ts(data.deliveredAt),
    items,
  };
}

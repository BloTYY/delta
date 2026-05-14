import { db } from '../../firebase';
import { getDoc, getDocs, collection, query, orderBy, doc, where, limit } from 'firebase/firestore';
import { getCourierById } from './couriers';
import {
  SHOP_PICKUP_COORDS,
  parseDeliveryCoords,
  buildDeliveryGeocodeQuery,
} from '../../utils/geo';

const ts = (v) => (v?.toDate?.()?.toISOString?.() ?? v);
const normStatus = (raw) => {
  const s = String(raw || '').toLowerCase();
  if (s === 'delivered') return 'Delivered';
  if (s === 'intransit' || s === 'in_transit' || s === 'in transit') return 'InTransit';
  if (s === 'taken') return 'Taken';
  if (s === 'shipped') return 'Shipped';
  if (s === 'confirmed') return 'Confirmed';
  return 'Pending';
};

export async function getDeliveryTracking(orderId) {
  const orderSnap = await getDoc(doc(db, 'orders', orderId));
  const orderData = orderSnap.exists() ? orderSnap.data() : null;

  let d = await getDoc(doc(db, 'deliveryTracking', orderId));
  if (!d.exists()) {
    const byOrderId = await getDocs(
      query(collection(db, 'deliveryTracking'), where('orderId', '==', orderId), limit(1))
    );
    d = byOrderId.empty ? null : byOrderId.docs[0];
  }
  const data = d?.data?.() ?? {};

  let events = [];
  if (d?.id) {
    const eventsSnap = await getDocs(
      query(
        collection(db, 'deliveryTracking', d.id, 'events'),
        orderBy('eventDate', 'desc')
      )
    );
    events = eventsSnap.docs.map((dd) => ({
      id: dd.id,
      ...dd.data(),
      eventDate: ts(dd.data().eventDate),
    }));
  }

  // Если подколлекции нет, формируем события из полей документа/заказа.
  if (events.length === 0) {
    const synthetic = [
      orderData?.takenAt || data.startedAt
        ? { id: 'syn-taken', eventType: 'Taken', eventDescription: 'Курьер взял заказ', eventDate: ts(orderData?.takenAt || data.startedAt) }
        : null,
      orderData?.shippedAt || normStatus(orderData?.status) === 'Shipped'
        ? { id: 'syn-shipped', eventType: 'Shipped', eventDescription: 'Заказ передан в доставку', eventDate: ts(orderData.shippedAt) }
        : null,
      orderData?.deliveredAt || normStatus(data.status) === 'Delivered'
        ? { id: 'syn-delivered', eventType: 'Delivered', eventDescription: 'Заказ доставлен', eventDate: ts(orderData?.deliveredAt || data.updatedAt) }
        : null,
    ].filter(Boolean);
    events = synthetic.sort((a, b) => new Date(b.eventDate || 0) - new Date(a.eventDate || 0));
  }

  const hasDelivered = events.some((ev) => ev.eventType === 'Delivered');
  const hasInTransit = events.some((ev) => ev.eventType === 'InTransit');
  const hasTaken = events.some((ev) => ev.eventType === 'Taken');
  const hasShipped = events.some((ev) => ev.eventType === 'Shipped');
  const orderStatus =
    hasDelivered
      ? 'Delivered'
      : hasInTransit
        ? 'InTransit'
        : hasTaken
          ? 'Taken'
          : hasShipped
            ? 'Shipped'
            : normStatus(orderData?.status || data.status);

  const resolvedCourierId =
    orderData?.assignedCourierId ||
    orderData?.courierId ||
    data.assignedCourierId ||
    data.courierId ||
    orderData?.courierId ||
    null;
  const courier = resolvedCourierId ? await getCourierById(resolvedCourierId) : null;

  if (!orderData && !d) return null;

  const deliveryCoords = parseDeliveryCoords(orderData);
  const deliveryGeocodeQuery = deliveryCoords ? '' : buildDeliveryGeocodeQuery(orderData);
  const deliveryAddressLabel = [orderData?.deliveryCity, orderData?.deliveryAddress]
    .filter(Boolean)
    .join(', ');

  return {
    id: d?.id || orderId,
    ...data,
    courierId: resolvedCourierId,
    orderStatus,
    courier,
    trackingNumber: data.trackingNumber ?? orderData?.trackingNumber ?? null,
    currentLocation: data.currentLocation ?? courier?.currentLocation ?? null,
    lastUpdatedAt: ts(data.lastUpdatedAt || orderData?.updatedAt),
    estimatedDeliveryDate: ts(data.estimatedDeliveryDate ?? null),
    events,
    pickup: { ...SHOP_PICKUP_COORDS },
    deliveryCoords,
    deliveryGeocodeQuery,
    deliveryAddressLabel,
  };
}

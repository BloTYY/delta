import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { getDeliveryTracking, getOrderById } from '../services/firebase';
import CourierMap from '../components/CourierMap';
import {
  SHOP_PICKUP_COORDS,
  buildDeliveryGeocodeQuery,
  parseDeliveryCoords,
} from '../utils/geo';
import './OrderDetail.css';

const ORDER_STATUS_RU = {
  Pending: 'Ожидает подтверждения',
  Confirmed: 'Подтверждён',
  Shipped: 'Отправлен',
  Delivered: 'Доставлен',
  Cancelled: 'Отменён',
};

const PAYMENT_STATUS_RU = {
  Pending: 'Ожидает оплаты',
  Paid: 'Оплачено',
  Failed: 'Оплата не прошла',
};

const PAYMENT_METHOD_RU = {
  card: 'Банковская карта',
  sbp: 'СБП',
  wallet: 'Онлайн-кошелёк',
  installment: 'Рассрочка',
  other: 'Другое',
};

export default function OrderDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id, user?.uid, isAdmin],
    queryFn: () => getOrderById(id, user?.uid, { isAdmin }),
    enabled: !!id && !!user?.uid,
  });

  const { data: tracking } = useQuery({
    queryKey: ['tracking', id, user?.uid],
    queryFn: () => getDeliveryTracking(id),
    enabled: !!id && !!user?.uid,
    refetchInterval: 15000,
    refetchIntervalInBackground: true,
  });

  if (isLoading) return <div className="loading">Загрузка...</div>;
  if (!order) {
    return (
      <div className="order-detail">
        <div className="container">
          <div className="info-card">
            <div className="empty-icon">📦</div>
            <h2>Заказ не найден</h2>
            <p>Проверьте номер заказа или вернитесь к списку заказов.</p>
          </div>
        </div>
      </div>
    );
  }

  const trackHasDelivered = tracking?.events?.some((ev) => ev.eventType === 'Delivered') ?? false;
  const trackHasPickedUp =
    tracking?.events?.some((ev) => ev.eventType === 'Taken' || ev.eventType === 'Shipped' || ev.eventType === 'InTransit') ?? false;
  const lat = tracking?.courier?.currentLatitude;
  const lng = tracking?.courier?.currentLongitude;
  const hasLocation = typeof lat === 'number' && typeof lng === 'number' && lat !== 0 && lng !== 0;
  const shouldShowCourier = hasLocation && trackHasPickedUp && !trackHasDelivered;

  const deliveryCoords = tracking?.deliveryCoords ?? parseDeliveryCoords(order);
  const dropoffGeocodeQuery = deliveryCoords
    ? ''
    : tracking?.deliveryGeocodeQuery || buildDeliveryGeocodeQuery(order);
  const deliveryAddressLabel =
    tracking?.deliveryAddressLabel ||
    [order.deliveryCity, order.deliveryAddress].filter(Boolean).join(', ');

  return (
    <div className="order-detail">
      <div className="container">
        <h1>Заказ {order.orderNumber}</h1>
        <div className="order-info-section">
          <div className="info-card">
            <h2>Информация о заказе</h2>
            <p><strong>Статус:</strong> {ORDER_STATUS_RU[order.status] || order.status}</p>
            <p><strong>Статус оплаты:</strong> {PAYMENT_STATUS_RU[order.paymentStatus] || order.paymentStatus}</p>
            {order.paymentMethod && (
              <p>
                <strong>Способ оплаты:</strong>{' '}
                {PAYMENT_METHOD_RU[order.paymentMethod] || order.paymentMethod}
              </p>
            )}
            <p><strong>Дата создания:</strong> {new Date(order.createdAt).toLocaleString('ru-RU')}</p>
            {order.shippedAt && (
              <p><strong>Отправлен:</strong> {new Date(order.shippedAt).toLocaleString('ru-RU')}</p>
            )}
            {order.deliveredAt && (
              <p><strong>Доставлен:</strong> {new Date(order.deliveredAt).toLocaleString('ru-RU')}</p>
            )}
          </div>
          <div className="info-card">
            <h2>Адрес доставки</h2>
            <p>{order.deliveryAddress}</p>
            <p>{order.deliveryCity}, {order.deliveryPostalCode}</p>
            {order.trackingNumber && (
              <Link to={`/tracking/${order.id}`} className="btn-primary">
                Отследить доставку
              </Link>
            )}
          </div>
        </div>

        <div className="order-tracking">
          <h2>Доставка</h2>
          <div className="order-tracking-card">
            {shouldShowCourier ? (
              <CourierMap
                key={id}
                pickup={{
                  lat: tracking?.pickup?.lat ?? SHOP_PICKUP_COORDS.lat,
                  lng: tracking?.pickup?.lng ?? SHOP_PICKUP_COORDS.lng,
                  title: 'Магазин',
                  subtitle: 'Забор заказа',
                }}
                dropoff={{
                  lat: deliveryCoords?.lat,
                  lng: deliveryCoords?.lng,
                  title: 'Доставка',
                  subtitle: deliveryAddressLabel || undefined,
                }}
                dropoffGeocodeQuery={dropoffGeocodeQuery}
                courier={{
                  lat,
                  lng,
                  title: tracking?.courier?.fullName ? `Курьер: ${tracking.courier.fullName}` : 'Курьер',
                  subtitle: tracking?.courier?.currentLocation || 'Текущее местоположение',
                }}
              />
            ) : (
              <div className="order-tracking-empty">
                {trackHasDelivered
                  ? 'Заказ доставлен — курьер больше не отображается.'
                  : trackHasPickedUp
                    ? 'Курьер появится на карте, когда в таблице couriers появятся координаты.'
                    : tracking?.courierId
                      ? 'Курьер появится на карте после того, как он возьмёт заказ.'
                      : 'Для этого заказа ещё не назначен курьер.'}
              </div>
            )}
          </div>
        </div>

        <div className="order-items">
          <h2>Товары</h2>
          {order.items?.map(item => (
            <div key={item.id} className="order-item">
              <div className="item-name">{item.product.name}</div>
              <div className="item-quantity">{item.quantity} шт.</div>
              <div className="item-price">{(Number(item.totalPrice) || 0).toLocaleString('ru-RU')} ₽</div>
            </div>
          ))}
          <div className="order-total">
            <strong>Итого: {(Number(order.totalAmount) || 0).toLocaleString('ru-RU')} ₽</strong>
          </div>
        </div>
      </div>
    </div>
  );
}


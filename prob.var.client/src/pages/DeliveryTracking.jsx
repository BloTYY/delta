import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getDeliveryTracking } from '../services/firebase';
import './DeliveryTracking.css';
import CourierMap from '../components/CourierMap';

const TRACKING_STATUS_RU = {
  Pending: 'Ожидает передачи курьеру',
  Taken: 'Курьер взял заказ',
  Shipped: 'Передан в доставку',
  InTransit: 'В пути',
  Delivered: 'Доставлен',
};

export default function DeliveryTracking() {
  const { orderId } = useParams();
  const { data: tracking, isLoading } = useQuery({
    queryKey: ['tracking', orderId],
    queryFn: () => getDeliveryTracking(orderId),
    enabled: !!orderId,
    refetchInterval: 15000,
    refetchIntervalInBackground: true,
  });

  if (isLoading) return <div className="loading">Загрузка...</div>;
  if (!tracking) {
    return (
      <div className="delivery-tracking">
        <div className="container">
          <div className="info-card">
            <div className="empty-icon">📦</div>
            <h2>Информация о доставке не найдена</h2>
            <p>Проверьте номер отслеживания или обратитесь в службу поддержки.</p>
          </div>
        </div>
      </div>
    );
  }

  const lat = tracking.courier?.currentLatitude;
  const lng = tracking.courier?.currentLongitude;
  const hasLocation =
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    lat !== 0 &&
    lng !== 0;

  const hasDelivered = tracking.events?.some((ev) => ev.eventType === 'Delivered') ?? false;
  const hasPickedUp =
    tracking.events?.some((ev) => ev.eventType === 'Taken' || ev.eventType === 'Shipped' || ev.eventType === 'InTransit') ?? false;

  // Курьер показывается строго из таблицы couriers.
  const shouldShowCourier = hasLocation && hasPickedUp && !hasDelivered;
  const statusRu = TRACKING_STATUS_RU[tracking.orderStatus] || tracking.orderStatus;

  return (
    <div className="delivery-tracking">
      <div className="container">
        <h1>Отслеживание доставки</h1>
        <div className="tracking-info">
          <div className="info-section">
            <h2>Номер отслеживания: {tracking.trackingNumber}</h2>
            <p><strong>Статус:</strong> {statusRu}</p>
            {!hasDelivered && tracking.courier?.currentLocation && (
              <p><strong>Текущее местоположение:</strong> {tracking.courier.currentLocation}</p>
            )}
            {tracking.estimatedDeliveryDate && (
              <p><strong>Ожидаемая доставка:</strong> {new Date(tracking.estimatedDeliveryDate).toLocaleDateString('ru-RU')}</p>
            )}
            {shouldShowCourier && (
              <div className="map-link">
                <a
                  href={`https://yandex.ru/maps/?pt=${lng},${lat}&z=10`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  Открыть на карте
                </a>
              </div>
            )}

            <div className="tracking-map">
              {shouldShowCourier ? (
                <CourierMap
                  key={orderId}
                  pickup={{
                    ...tracking.pickup,
                    title: 'Магазин',
                    subtitle: 'Забор заказа',
                  }}
                  dropoff={{
                    lat: tracking.deliveryCoords?.lat,
                    lng: tracking.deliveryCoords?.lng,
                    title: 'Доставка',
                    subtitle: tracking.deliveryAddressLabel || undefined,
                  }}
                  dropoffGeocodeQuery={tracking.deliveryCoords ? '' : tracking.deliveryGeocodeQuery || ''}
                  courier={{
                    lat,
                    lng,
                    title: tracking.courier?.fullName ? `Курьер: ${tracking.courier.fullName}` : 'Курьер',
                    subtitle: tracking.courier?.currentLocation || 'Текущее местоположение',
                  }}
                />
              ) : (
                <div className="tracking-map-empty">
                  {hasDelivered
                    ? 'После доставки курьер больше не отображается.'
                    : tracking.courierId
                      ? 'Курьер появится на карте после передачи заказа в доставку.'
                      : 'Для этого заказа ещё не назначен курьер.'}
                </div>
              )}
            </div>
          </div>
          {tracking.events && tracking.events.length > 0 && (
            <div className="events-section">
              <h2>История событий</h2>
              <div className="events-list">
                {tracking.events.map((event, index) => (
                  <div key={index} className="event-item">
                    <div className="event-date">
                      {new Date(event.eventDate).toLocaleString('ru-RU')}
                    </div>
                    <div className="event-description">{event.eventDescription}</div>
                    {event.location && (
                      <div className="event-location">{event.location}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


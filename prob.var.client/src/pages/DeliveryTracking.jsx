import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { useEffect } from 'react';
import './DeliveryTracking.css';

// Простая карта без react-leaflet (можно заменить на интеграцию с Яндекс.Картами или Google Maps)

export default function DeliveryTracking() {
  const { orderId } = useParams();
  const { data: tracking, isLoading } = useQuery({
    queryKey: ['tracking', orderId],
    queryFn: async () => {
      const response = await api.get(`/delivery/track/${orderId}`);
      return response.data;
    }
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

  const hasLocation = tracking.currentLatitude && tracking.currentLongitude;

  useEffect(() => {
    if (hasLocation) {
      // Можно интегрировать Яндекс.Карты или Google Maps
      // Для демо используем простую ссылку
    }
  }, [hasLocation]);

  return (
    <div className="delivery-tracking">
      <div className="container">
        <h1>Отслеживание доставки</h1>
        <div className="tracking-info">
          <div className="info-section">
            <h2>Номер отслеживания: {tracking.trackingNumber}</h2>
            <p><strong>Статус:</strong> {tracking.orderStatus}</p>
            {tracking.currentLocation && (
              <p><strong>Текущее местоположение:</strong> {tracking.currentLocation}</p>
            )}
            {tracking.estimatedDeliveryDate && (
              <p><strong>Ожидаемая доставка:</strong> {new Date(tracking.estimatedDeliveryDate).toLocaleDateString('ru-RU')}</p>
            )}
            {hasLocation && (
              <div className="map-link">
                <a
                  href={`https://yandex.ru/maps/?pt=${tracking.currentLongitude},${tracking.currentLatitude}&z=10`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-map"
                >
                  Открыть на карте
                </a>
              </div>
            )}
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


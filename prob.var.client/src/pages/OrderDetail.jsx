import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import './OrderDetail.css';

export default function OrderDetail() {
  const { id } = useParams();
  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const response = await api.get(`/orders/${id}`);
      return response.data;
    }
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

  return (
    <div className="order-detail">
      <div className="container">
        <h1>Заказ {order.orderNumber}</h1>
        <div className="order-info-section">
          <div className="info-card">
            <h2>Информация о заказе</h2>
            <p><strong>Статус:</strong> {order.status}</p>
            <p><strong>Статус оплаты:</strong> {order.paymentStatus}</p>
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
              <Link to={`/tracking/${order.id}`} className="btn-track">
                Отследить доставку
              </Link>
            )}
          </div>
        </div>
        <div className="order-items">
          <h2>Товары</h2>
          {order.items?.map(item => (
            <div key={item.id} className="order-item">
              <div className="item-name">{item.product.name}</div>
              <div className="item-quantity">{item.quantity} шт.</div>
              <div className="item-price">{item.totalPrice} ₽</div>
            </div>
          ))}
          <div className="order-total">
            <strong>Итого: {order.totalAmount} ₽</strong>
          </div>
        </div>
      </div>
    </div>
  );
}


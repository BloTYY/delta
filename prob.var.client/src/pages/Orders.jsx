import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import './Orders.css';

export default function Orders() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const response = await api.get('/orders');
      return response.data;
    }
  });

  if (isLoading) return <div className="loading">Загрузка...</div>;

  if (!orders || orders.length === 0) {
    return (
      <div className="orders">
        <div className="container">
          <h1>Мои заказы</h1>
          <div className="empty-orders">
            <div className="empty-icon">📦</div>
            <h2>У вас пока нет заказов</h2>
            <p>Начните покупки в нашем каталоге и ваши заказы появятся здесь</p>
            <Link to="/catalog" className="btn-primary">Перейти в каталог</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="orders">
      <div className="container">
        <h1>Мои заказы</h1>
        <div className="orders-list">
          {orders.map(order => (
            <Link key={order.id} to={`/order/${order.id}`} className="order-card">
              <div className="order-header">
                <span className="order-number">{order.orderNumber}</span>
                <span className={`status status-${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </div>
              <div className="order-info">
                <p>Дата: {new Date(order.createdAt).toLocaleDateString('ru-RU')}</p>
                <p>Товаров: {order.itemsCount}</p>
                <p className="order-total">Сумма: {order.totalAmount} ₽</p>
              </div>
              {order.trackingNumber && (
                <Link
                  to={`/tracking/${order.id}`}
                  className="track-link"
                  onClick={(e) => e.stopPropagation()}
                >
                  Отследить доставку
                </Link>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}


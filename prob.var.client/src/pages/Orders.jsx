import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getOrdersByUser } from '../services/firebase';
import './Orders.css';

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

export default function Orders() {
  const { user } = useAuth();
  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders', user?.uid],
    queryFn: () => getOrdersByUser(user?.uid),
    enabled: !!user?.uid,
  });

  if (!user) {
    return (
      <div className="orders">
        <div className="container">
          <h1>Мои заказы</h1>
          <div className="empty-orders">
            <div className="empty-icon">🔐</div>
            <h2>Войдите в аккаунт</h2>
            <p>Чтобы видеть историю заказов, войдите или зарегистрируйтесь.</p>
            <Link to="/login" className="btn-primary">Войти</Link>
          </div>
        </div>
      </div>
    );
  }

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
                  {ORDER_STATUS_RU[order.status] || order.status}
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


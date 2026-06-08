import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getOrdersByUser, getOrdersCountByUser } from '../services/firebase';
import { Spinner, EmptyState } from '../components/ui';
import Pagination from '../components/Pagination';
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
  const { user, loading: authLoading } = useAuth();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders', user?.uid, page, pageSize],
    queryFn: () => getOrdersByUser(user?.uid, { page, pageSize }),
    enabled: !!user?.uid,
    staleTime: 5 * 60 * 1000,
  });

  const { data: totalCount, isLoading: countLoading } = useQuery({
    queryKey: ['orders-count', user?.uid],
    queryFn: () => getOrdersCountByUser(user?.uid),
    enabled: !!user?.uid,
    staleTime: 5 * 60 * 1000,
  });

  if (authLoading) {
    return (
      <div className="orders">
        <div className="container">
          <h1 className="page-header">Мои заказы</h1>
          <Spinner text="Проверка авторизации..." />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="orders">
        <div className="container">
          <h1 className="page-header">Мои заказы</h1>
          <EmptyState
            icon="alert"
            title="Войдите в аккаунт"
            description="Чтобы видеть историю заказов, войдите или зарегистрируйтесь."
            action={<Link to="/login" className="btn-primary">Войти</Link>}
          />
        </div>
      </div>
    );
  }

  const totalOrders = totalCount ?? 0;
  const pagedOrders = orders ?? [];

  if (isLoading || countLoading) {
    return (
      <div className="orders">
        <div className="container">
          <h1 className="page-header">Мои заказы</h1>
          <Spinner text="Загрузка заказов..." />
        </div>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="orders">
        <div className="container">
          <h1 className="page-header">Мои заказы</h1>
          <EmptyState
            icon="package"
            title="У вас пока нет заказов"
            description="Начните покупки в нашем каталоге и ваши заказы появятся здесь"
            action={<Link to="/catalog" className="btn-primary">Перейти в каталог</Link>}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="orders">
      <div className="container">
        <h1 className="page-header">Мои заказы</h1>
        <div className="orders-list">
          {pagedOrders.map((order) => (
            <Link key={order.id} to={`/order/${order.id}`} className="order-card">
              <div className="order-header">
                <span className="order-number">{order.orderNumber}</span>
                <span className={`status status-${(order.status || 'pending').toLowerCase()}`}>
                  {ORDER_STATUS_RU[order.status] || order.status || 'Неизвестно'}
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

        <Pagination
          totalItems={totalOrders}
          itemsPerPage={pageSize}
          currentPage={page}
          onPageChange={setPage}
          showCounter
          showPageSizeSelect
          pageSizeOptions={[5, 10, 20]}
          onPageSizeChange={(n) => {
            setPageSize(n);
            setPage(1);
          }}
        />
      </div>
    </div>
  );
}

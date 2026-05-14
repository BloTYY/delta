import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAdminStats, updateOrderAdmin } from '../../services/firebase/admin';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminInfo() {
  const queryClient = useQueryClient();
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: getAdminStats,
  });

  const updateOrder = useMutation({
    mutationFn: ({ id, status }) => updateOrderAdmin(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] }),
  });

  if (isLoading) return <div className="container admin-loading">Загрузка…</div>;

  const fmt = dashboard?.sales?.formatMoney ?? ((n) => (n ?? 0).toFixed(2) + ' ₽');
  const fmtDate = dashboard?.formatDate ?? ((d) => d || '—');

  return (
    <div className="container">
      <div className="admin-header">
        <h1>Вся информация</h1>
        <p className="admin-hint">
          Сводка по продажам, каталогу и заказам. Полное управление — в разделах выше.
        </p>
      </div>

      {dashboard && (
        <div className="dashboard-content">
          <section className="admin-section">
            <h2>Продажи</h2>
            <div className="metrics-grid">
              <div className="metric-card">
                <h3>Выручка</h3>
                <p className="metric-value metric-value--primary">{fmt(dashboard.sales?.totalRevenue)}</p>
              </div>
              <div className="metric-card">
                <h3>Заказов</h3>
                <p className="metric-value">{dashboard.sales?.totalOrders ?? 0}</p>
              </div>
              <div className="metric-card">
                <h3>Средний чек</h3>
                <p className="metric-value">{fmt(dashboard.sales?.averageOrderValue)}</p>
              </div>
            </div>
          </section>

          <section className="admin-section">
            <h2>Каталог и контент</h2>
            <div className="metrics-grid metrics-grid--compact">
              <div className="metric-card metric-card--compact">
                <h3>Товаров в каталоге</h3>
                <p className="metric-value">{dashboard.productsCount ?? 0}</p>
              </div>
              <div className="metric-card metric-card--compact">
                <h3>Категорий</h3>
                <p className="metric-value">{dashboard.categoriesCount ?? 0}</p>
              </div>
              <div className="metric-card metric-card--compact">
                <h3>Акций</h3>
                <p className="metric-value">{dashboard.counts?.promotions ?? 0}</p>
              </div>
              <div className="metric-card metric-card--compact">
                <h3>Статей в блоге</h3>
                <p className="metric-value">{dashboard.counts?.blogPosts ?? 0}</p>
              </div>
              <div className="metric-card metric-card--compact">
                <h3>UGC постов</h3>
                <p className="metric-value">{dashboard.counts?.ugcPosts ?? 0}</p>
              </div>
            </div>
            {dashboard.categories?.length > 0 && (
              <div className="admin-categories">
                <span className="admin-categories-label">Категории:</span>{' '}
                {dashboard.categories.join(', ')}
              </div>
            )}
          </section>

          <section className="admin-section">
            <h2>Заказы по статусу</h2>
            <div className="status-grid">
              {Object.entries(dashboard.statusCounts || {}).map(([status, count]) => (
                <div key={status} className="status-badge">
                  <span className="status-name">{status}</span>
                  <span className="status-count">{count}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="admin-section">
            <h2>Последние заказы</h2>
            {dashboard.recentOrders?.length > 0 ? (
              <div className="admin-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Номер</th>
                      <th>Дата</th>
                      <th>Сумма</th>
                      <th>Статус</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td>
                          <Link to={`/order/${o.id}`} className="admin-order-link">{o.orderNumber}</Link>
                        </td>
                        <td>{fmtDate(o.createdAt)}</td>
                        <td>{fmt(o.totalAmount)}</td>
                        <td>
                          <select
                            value={o.status || 'Pending'}
                            onChange={(e) => updateOrder.mutate({ id: o.id, status: e.target.value })}
                            disabled={updateOrder.isPending}
                            className="admin-select-inline"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="admin-empty">Заказов пока нет</p>
            )}
          </section>

          {dashboard.topProducts?.length > 0 && (
            <section className="admin-section">
              <h2>Топ товаров по продажам</h2>
              <div className="admin-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Товар</th>
                      <th>Продано шт.</th>
                      <th>Выручка</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.topProducts.map((product, idx) => (
                      <tr key={product.id}>
                        <td>{idx + 1}</td>
                        <td>{product.name}</td>
                        <td>{product.quantity}</td>
                        <td>{fmt(product.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

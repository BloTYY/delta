import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import './Dashboard.css';

export default function AdminDashboard() {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const response = await api.get('/reports/dashboard');
      return response.data;
    }
  });

  if (isLoading) return <div className="loading">Загрузка...</div>;

  return (
    <div className="admin-dashboard">
      <div className="container">
        <h1>Административная панель</h1>
        {dashboard && (
          <div className="dashboard-content">
            <div className="metrics-grid">
              <div className="metric-card">
                <h3>Выручка</h3>
                <p className="metric-value">{dashboard.sales?.totalRevenue?.toFixed(2)} ₽</p>
              </div>
              <div className="metric-card">
                <h3>Заказов</h3>
                <p className="metric-value">{dashboard.sales?.totalOrders}</p>
              </div>
              <div className="metric-card">
                <h3>Средний чек</h3>
                <p className="metric-value">{dashboard.sales?.averageOrderValue?.toFixed(2)} ₽</p>
              </div>
              <div className="metric-card">
                <h3>Конверсия</h3>
                <p className="metric-value">{dashboard.sales?.conversionRate?.toFixed(1)}%</p>
              </div>
            </div>
            
            {dashboard.topProducts && dashboard.topProducts.length > 0 && (
              <div className="section">
                <h2>Топ товаров</h2>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Товар</th>
                      <th>Продано</th>
                      <th>Выручка</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.topProducts.map(product => (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td>{product.totalSold}</td>
                        <td>{product.revenue?.toFixed(2)} ₽</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}


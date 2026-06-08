import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp,
  ShoppingBag,
  BarChart3,
  Box,
  Tag,
  FileText,
  Users,
  Trash2,
  Calendar,
  CalendarDays,
} from 'lucide-react';
import {
  getAdminStats,
  calculateReportForMonth,
  calculateReportForYear,
} from '../../services/firebase/admin';
import { Spinner } from '../../components/ui';
import './Dashboard.css';

const salesMetrics = [
  { key: 'totalRevenue', label: 'Выручка', icon: TrendingUp },
  { key: 'totalOrders', label: 'Заказов', icon: ShoppingBag },
  { key: 'averageOrderValue', label: 'Средний чек', icon: BarChart3 },
];

const catalogMetrics = [
  { key: 'productsCount', label: 'Товаров в каталоге', icon: Box },
  { key: 'promotions', label: 'Акций', icon: Tag, path: 'counts' },
  { key: 'blogPosts', label: 'Статей в блоге', icon: FileText, path: 'counts' },
  { key: 'ugcPosts', label: 'UGC постов', icon: Users, path: 'counts' },
];

export default function AdminInfo() {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: getAdminStats,
    staleTime: 2 * 60 * 1000,
  });

  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportTitle, setReportTitle] = useState('');

  const handleClearReport = () => {
    setReport(null);
    setReportTitle('');
  };

  const handleCalculateMonth = async () => {
    setReportLoading(true);
    try {
      const data = await calculateReportForMonth();
      const now = new Date();
      const monthName = now.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
      setReportTitle(`Отчет за ${monthName}`);
      setReport(data);
    } catch (err) {
      console.error(err);
    } finally {
      setReportLoading(false);
    }
  };

  const handleCalculateYear = async () => {
    setReportLoading(true);
    try {
      const data = await calculateReportForYear();
      const now = new Date();
      setReportTitle(`Отчет за ${now.getFullYear()} год`);
      setReport(data);
    } catch (err) {
      console.error(err);
    } finally {
      setReportLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container">
        <Spinner text="Загрузка данных..." />
      </div>
    );
  }

  const fmt = dashboard?.sales?.formatMoney ?? ((n) => (n ?? 0).toFixed(2) + ' ₽');

  return (
    <div className="container">
      <div className="admin-header">
        <h1 className="page-header">Вся информация</h1>
        <p className="admin-hint">Сводка по продажам, каталогу и контенту.</p>
      </div>

      <div className="admin-actions">
        <button
          className="admin-action-btn admin-action-btn--danger"
          onClick={handleClearReport}
          disabled={!report || reportLoading}
        >
          <Trash2 size={18} />
          Очистить отчет
        </button>
        <button
          className="admin-action-btn"
          onClick={handleCalculateMonth}
          disabled={reportLoading}
        >
          <Calendar size={18} />
          Рассчитать за месяц
        </button>
        <button
          className="admin-action-btn"
          onClick={handleCalculateYear}
          disabled={reportLoading}
        >
          <CalendarDays size={18} />
          Рассчитать за год
        </button>
      </div>

      {reportLoading && (
        <div className="admin-report-loading">
          <Spinner text="Формирование отчета..." />
        </div>
      )}

      {report && !reportLoading && (
        <section className="admin-section admin-section--report">
          <h2>{reportTitle}</h2>
          <div className="metrics-grid">
            {salesMetrics.map((m) => (
              <div key={`report-${m.key}`} className="metric-card">
                <div className="metric-card__icon">
                  <m.icon size={24} strokeWidth={1.5} />
                </div>
                <h3>{m.label}</h3>
                <p className={`metric-value ${m.key === 'totalRevenue' ? 'metric-value--primary' : ''}`}>
                  {m.key === 'totalOrders'
                    ? (report[m.key] ?? 0)
                    : fmt(report[m.key])}
                </p>
              </div>
            ))}
          </div>

          {report.topProducts?.length > 0 && (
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
                  {report.topProducts.map((product, idx) => (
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
          )}
        </section>
      )}

      {dashboard && (
        <div className="dashboard-content">
          <section className="admin-section">
            <h2>Продажи</h2>
            <div className="metrics-grid">
              {salesMetrics.map((m) => (
                <div key={m.key} className="metric-card">
                  <div className="metric-card__icon">
                    <m.icon size={24} strokeWidth={1.5} />
                  </div>
                  <h3>{m.label}</h3>
                  <p className={`metric-value ${m.key === 'totalRevenue' ? 'metric-value--primary' : ''}`}>
                    {m.key === 'totalOrders'
                      ? (dashboard.sales?.[m.key] ?? 0)
                      : fmt(dashboard.sales?.[m.key])}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="admin-section">
            <h2>Каталог и контент</h2>
            <div className="metrics-grid metrics-grid--compact">
              {catalogMetrics.map((m) => {
                const value = m.path ? dashboard[m.path]?.[m.key] : dashboard[m.key];
                return (
                  <div key={m.key} className="metric-card metric-card--compact">
                    <div className="metric-card__icon">
                      <m.icon size={20} strokeWidth={1.5} />
                    </div>
                    <h3>{m.label}</h3>
                    <p className="metric-value">{value ?? 0}</p>
                  </div>
                );
              })}
            </div>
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

import { Outlet, NavLink, Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import './AdminLayout.css';

export default function AdminLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="admin-loading">
        <Loader2 className="spin" size={32} />
        <p>Проверка доступа…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-subheader">
        <div className="container">
          <nav className="admin-tabs">
            <NavLink
              to="/admin"
              end
              className={({ isActive }) => `admin-tab ${isActive ? 'admin-tab--active' : ''}`}
            >
              1. Вся информация
            </NavLink>
            <NavLink
              to="/admin/tables"
              className={({ isActive }) => `admin-tab ${isActive ? 'admin-tab--active' : ''}`}
            >
              2. Управление таблицами
            </NavLink>
            <NavLink
              to="/admin/products"
              className={({ isActive }) => `admin-tab ${isActive ? 'admin-tab--active' : ''}`}
            >
              3. Карточки товаров
            </NavLink>
            <NavLink
              to="/admin/ugc-moderation"
              className={({ isActive }) => `admin-tab ${isActive ? 'admin-tab--active' : ''}`}
            >
              4. Модерация галереи
            </NavLink>

          </nav>
        </div>
      </div>
      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  );
}

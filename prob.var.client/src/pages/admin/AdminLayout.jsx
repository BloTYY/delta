import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './AdminLayout.css';
import NotFound from '../NotFound';

export default function AdminLayout() {
  const { user } = useAuth();

  if (!user) {
    // Если не авторизован — трактуем как отсутствие страницы (без подсказок).
    return <NotFound />;
  }

  if (user.role !== 'admin') {
    return <NotFound />;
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
          </nav>
        </div>
      </div>
      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  );
}

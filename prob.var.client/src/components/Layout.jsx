import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="layout">
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">Дельта</Link>
          <nav className="nav">
            <Link to="/catalog">Каталог</Link>
            <Link to="/promotions">Акции</Link>
            <Link to="/gallery">Галерея</Link>
            <Link to="/about">О нас</Link>
            <Link to="/blog">Блог</Link>
            {user ? (
              <>
                <Link to="/profile">Профиль</Link>
                <Link to="/orders">Заказы</Link>
                <Link to="/gamification">Квест</Link>
                <Link to="/cart">Корзина</Link>
                {user.email === 'admin@delta.ru' && <Link to="/admin">Админ</Link>}
                <button type="button" onClick={handleLogout} className="btn-logout">Выйти</button>
              </>
            ) : (
              <>
                <Link to="/login">Войти</Link>
                <Link to="/register">Регистрация</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <p>&copy; 2024 Дельта</p>
      </footer>
    </div>
  );
}

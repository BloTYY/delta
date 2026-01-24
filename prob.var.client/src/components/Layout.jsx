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
        <div className="container">
          <Link to="/" className="logo">
            <h1>🐟 Дельта</h1>
          </Link>
          <nav className="nav">
            <Link to="/catalog">Каталог</Link>
            <Link to="/promotions">Акции</Link>
            <Link to="/gallery">Галерея вкуса</Link>
            <Link to="/about">О компании</Link>
            <Link to="/blog">Блог</Link>
            {user ? (
              <>
                <Link to="/profile">Личный кабинет</Link>
                <Link to="/orders">Заказы</Link>
                <Link to="/gamification">Рыбный квест</Link>
                <Link to="/cart">Корзина</Link>
                {user.email === 'admin@delta.ru' && (
                  <Link to="/admin">Админ-панель</Link>
                )}
                <button onClick={handleLogout} className="btn-logout">Выйти</button>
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
        <div className="container">
          <p>&copy; 2024 Дельта - Рыбный магазин. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
}

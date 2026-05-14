import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './Layout.css';
import SupportFab from './SupportFab';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const handleNavigate = (path) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  return (
    <div className="layout">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <Link to="/" className="logo">Дельта</Link>
            <span className="logo-pill">онлайн‑маркет свежей рыбы</span>
          </div>
          <nav className="nav">
            <div className="nav-menu">
              <button
                type="button"
                className={`nav-toggle ${isMenuOpen ? 'nav-toggle-open' : ''}`}
                onClick={() => setIsMenuOpen((open) => !open)}
              >
                <span className="nav-toggle-label">Меню</span>
                <span className="nav-toggle-icon" />
              </button>
              <div className={`nav-dropdown ${isMenuOpen ? 'nav-dropdown-open' : ''}`}>
                <button type="button" className="nav-item" onClick={() => handleNavigate('/catalog')}>
                  Каталог
                </button>
                <button type="button" className="nav-item" onClick={() => handleNavigate('/promotions')}>
                  Акции
                </button>
                <button type="button" className="nav-item" onClick={() => handleNavigate('/gallery')}>
                  Галерея
                </button>
                <button type="button" className="nav-item" onClick={() => handleNavigate('/about')}>
                  О нас
                </button>
                <button type="button" className="nav-item" onClick={() => handleNavigate('/blog')}>
                  Блог
                </button>
                {user ? (
                  <>
                    <button type="button" className="nav-item" onClick={() => handleNavigate('/orders')}>
                      Заказы
                    </button>
                    <button type="button" className="nav-item" onClick={() => handleNavigate('/gamification')}>
                      Квест
                    </button>
                    <button type="button" className="nav-item" onClick={() => handleNavigate('/cart')}>
                      Корзина
                    </button>
                    {user.role === 'admin' && (
                      <button type="button" className="nav-item nav-item-admin" onClick={() => handleNavigate('/admin')}>
                        Панель админа
                      </button>
                    )}
                    <button
                      type="button"
                      className="nav-item nav-item-danger"
                      onClick={handleLogout}
                    >
                      Выйти
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className="nav-item" onClick={() => handleNavigate('/login')}>
                      Войти
                    </button>
                    <button type="button" className="nav-item" onClick={() => handleNavigate('/register')}>
                      Регистрация
                    </button>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              className="profile-button"
              onClick={() => handleNavigate(user ? '/profile' : '/login')}
              aria-label={user ? 'Профиль' : 'Войти'}
            >
              <span className="profile-avatar">
                <span className="profile-icon-head" />
                <span className="profile-icon-body" />
              </span>
            </button>
          </nav>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <nav className="footer-nav" aria-label="О компании">
            <Link to="/about">О компании</Link>
            <Link to="/team">Команда</Link>
            <Link to="/quality">Сертификаты</Link>
            <Link to="/partnership">Сотрудничество</Link>
            <Link to="/production">Производство</Link>
            <Link to="/careers">Карьера</Link>
          </nav>
          <p className="footer-copy">&copy; 2024 Дельта</p>
        </div>
      </footer>
      <SupportFab />
    </div>
  );
}

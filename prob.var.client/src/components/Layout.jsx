import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  LayoutGrid,
  Tag,
  Image,
  Info,
  BookOpen,
  Package,
  Trophy,
  ShoppingCart,
  Shield,
  LogOut,
  LogIn,
  UserPlus,
  User,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import './Layout.css';
import SupportFab from './SupportFab';
import ToastContainer from './ToastContainer';
import CartPreview from './CartPreview';
import CompareBar from './CompareBar';

const navItems = [
  { path: '/catalog', label: 'Каталог', icon: LayoutGrid },
  { path: '/promotions', label: 'Акции', icon: Tag },
  { path: '/gallery', label: 'Галерея', icon: Image },
  { path: '/about', label: 'О нас', icon: Info },
  { path: '/blog', label: 'Блог', icon: BookOpen },
];

const authNavItems = [
  { path: '/orders', label: 'Заказы', icon: Package },
  { path: '/gamification', label: 'Квест', icon: Trophy },
  { path: '/cart', label: 'Корзина', icon: ShoppingCart },
];

function getCartCount() {
  try {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    return Array.isArray(cart) ? cart.reduce((sum, i) => sum + (parseInt(i.quantity, 10) || 0), 0) : 0;
  } catch {
    return 0;
  }
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(getCartCount);

  useEffect(() => {
    const onStorage = () => setCartCount(getCartCount());
    window.addEventListener('storage', onStorage);
    const onCartChange = () => setCartCount(getCartCount());
    window.addEventListener('cart-change', onCartChange);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('cart-change', onCartChange);
    };
  }, []);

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
                aria-label={isMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
              >
                <span className="nav-toggle-label">Меню</span>
                {isMenuOpen ? <X size={16} /> : <Menu size={16} />}
              </button>
              <div className={`nav-dropdown ${isMenuOpen ? 'nav-dropdown-open' : ''}`}>
                {navItems.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    className="nav-item"
                    onClick={() => handleNavigate(item.path)}
                  >
                    <item.icon size={16} strokeWidth={2} />
                    {item.label}
                  </button>
                ))}
                {user ? (
                  <>
                    {authNavItems.map((item) => (
                      <button
                        key={item.path}
                        type="button"
                        className="nav-item"
                        onClick={() => handleNavigate(item.path)}
                      >
                        <item.icon size={16} strokeWidth={2} />
                        {item.label}
                      </button>
                    ))}
                    {user.role === 'admin' && (
                      <button
                        type="button"
                        className="nav-item nav-item-admin"
                        onClick={() => handleNavigate('/admin')}
                      >
                        <Shield size={16} strokeWidth={2} />
                        Панель админа
                      </button>
                    )}
                    <button
                      type="button"
                      className="nav-item nav-item-danger"
                      onClick={handleLogout}
                    >
                      <LogOut size={16} strokeWidth={2} />
                      Выйти
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="nav-item"
                      onClick={() => handleNavigate('/login')}
                    >
                      <LogIn size={16} strokeWidth={2} />
                      Войти
                    </button>
                    <button
                      type="button"
                      className="nav-item"
                      onClick={() => handleNavigate('/register')}
                    >
                      <UserPlus size={16} strokeWidth={2} />
                      Регистрация
                    </button>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
              title={isDark ? 'Светлая тема' : 'Тёмная тема'}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <CartPreview>
              <button
                type="button"
                className="header-cart-btn"
                onClick={() => handleNavigate('/cart')}
                aria-label="Корзина"
              >
                <ShoppingCart size={22} strokeWidth={2} />
                {cartCount > 0 && (
                  <span className="header-cart-badge">{cartCount > 99 ? '99+' : cartCount}</span>
                )}
              </button>
            </CartPreview>
            <button
              type="button"
              className="profile-button"
              onClick={() => handleNavigate(user ? '/profile' : '/login')}
              aria-label={user ? 'Профиль' : 'Войти'}
            >
              <span className="profile-avatar">
                <User size={20} strokeWidth={2.5} color="#fff" />
              </span>
            </button>
          </nav>
        </div>
      </header>
      <main className="main">
        <div className="page-wrapper">
          <Outlet />
        </div>
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" className="footer-logo">Дельта</Link>
              <p className="footer-desc">
                Онлайн‑маркет свежей рыбы и морепродуктов. Доставляем качество от прилавка до порога по всей России.
              </p>
            </div>

            <div className="footer-col">
              <h4>Покупателям</h4>
              <nav aria-label="Покупателям">
                <Link to="/catalog">Каталог</Link>
                <Link to="/promotions">Акции</Link>
                <Link to="/orders">Заказы</Link>
                <Link to="/cart">Корзина</Link>
              </nav>
            </div>

            <div className="footer-col">
              <h4>Компания</h4>
              <nav aria-label="Компания">
                <Link to="/about">О компании</Link>
                <Link to="/team">Команда</Link>
                <Link to="/production">Производство</Link>
                <Link to="/careers">Карьера</Link>
                <Link to="/blog">Блог</Link>
              </nav>
            </div>

            <div className="footer-col">
              <h4>Информация</h4>
              <nav aria-label="Информация">
                <Link to="/quality">Сертификаты</Link>
                <Link to="/partnership">Сотрудничество</Link>
                <Link to="/gallery">Галерея</Link>
                <Link to="/support">Поддержка</Link>
              </nav>
            </div>

            <div className="footer-col">
              <h4>Контакты</h4>
              <div className="footer-contacts">
                <p><a href="tel:+78001234567">8 (800) 123-45-67</a></p>
                <p><a href="mailto:deltacheb-support@mail.ru">deltacheb-support@mail.ru</a></p>
                <p>428012, Чувашская Республика, город Чебоксары, пр-кт И.Я.Яковлева, д. 39 к. б</p>
                <p className="footer-hours">Ежедневно 08:00 — 20:00</p>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p className="footer-copy">&copy; 2026 ООО «Дельта»</p>
            <nav className="footer-legal" aria-label="Правовая информация">
              <span>Все права защищены</span>
            </nav>
          </div>
        </div>
      </footer>
      <SupportFab />
      <ToastContainer />
      <CompareBar />
    </div>
  );
}

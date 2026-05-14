import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getProducts } from '../services/firebase';
import './Home.css';

export default function Home() {
  const { data } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => getProducts({ pageSize: 6 }),
  });
  const products = data?.products ?? [];

  return (
    <div className="home">
      <section className="hero">
        <div className="container">
          <div className="hero-inner">
            <div className="hero-copy">
              <span className="hero-badge">Онлайн‑маркет свежей рыбы</span>
              <h1>Свежесть моря в один клик</h1>
              <p className="hero-subtitle">
                Отборная рыба и морепродукты с бережной логистикой и контролем
                качества — от моря до вашей кухни.
              </p>
              <div className="hero-actions">
                <Link to="/catalog" className="btn-primary">В каталог</Link>
                <Link to="/about" className="hero-link">О компании</Link>
              </div>
              <div className="hero-stats">
                <div className="hero-stat">
                  <span className="hero-stat-value">50+</span>
                  <span className="hero-stat-label">видов рыбы</span>
                </div>
                <div className="hero-stat">
                  <span className="hero-stat-value">24 ч</span>
                  <span className="hero-stat-label">отгрузка заказа</span>
                </div>
                <div className="hero-stat">
                  <span className="hero-stat-value">4.9</span>
                  <span className="hero-stat-label">оценка клиентов</span>
                </div>
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-card">
                <div className="hero-card-badge">Свежий улов</div>
                <div className="hero-card-main">🐟</div>
                <p>Подборка дня с лучшими предложениями по цене и качеству.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon">🚚</div>
              <h3>Доставка по России</h3>
              <p>Быстрая доставка с отслеживанием на карте</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎮</div>
              <h3>Рыбный квест</h3>
              <p>Зарабатывайте баллы и получайте награды</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📸</div>
              <h3>Галерея вкуса</h3>
              <p>Делитесь фото блюд и участвуйте в конкурсах</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⭐</div>
              <h3>Качество</h3>
              <p>Сертифицированная продукция высшего качества</p>
            </div>
          </div>
        </div>
      </section>

      {products && products.length > 0 && (
        <section className="featured-products">
          <div className="container">
            <h2>Популярное</h2>
            <div className="products-grid">
              {products.map(product => (
                <Link key={product.id} to={`/product/${product.id}`} className="product-card">
                  {product.imageUrl && (
                    <img src={product.imageUrl} alt={product.name} />
                  )}
                  <h3>{product.name}</h3>
                  <div className="price">
                    {product.discountPrice ? (
                      <>
                        <span className="old-price">{product.price} ₽</span>
                        <span className="new-price">{product.discountPrice} ₽</span>
                      </>
                    ) : (
                      <span>{product.price} ₽</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
            <Link to="/catalog" className="btn-secondary">Все товары</Link>
          </div>
        </section>
      )}
    </div>
  );
}


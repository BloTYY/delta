import { Link } from 'react-router-dom';
import { useParallax } from '../hooks/useParallax';
import TiltCard from '../components/TiltCard';
import { useQuery } from '@tanstack/react-query';
import { Fish, Truck, Gamepad2, Camera, Award } from 'lucide-react';
import { getProducts } from '../services/firebase';
import { Skeleton } from '../components/ui';
import './Home.css';

const features = [
  { icon: Truck, title: 'Доставка по России', desc: 'Быстрая доставка с отслеживанием на карте' },
  { icon: Gamepad2, title: 'Рыбный квест', desc: 'Зарабатывайте баллы и получайте награды' },
  { icon: Camera, title: 'Галерея вкуса', desc: 'Делитесь фото блюд и участвуйте в конкурсах' },
  { icon: Award, title: 'Качество', desc: 'Сертифицированная продукция высшего качества' },
];

export default function Home() {
  const parallax = useParallax(12);
  const { data, isLoading } = useQuery({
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
              <div className="hero-card" style={{ transform: `translate(${parallax.x}px, ${parallax.y}px)` }}>
                <div className="hero-card-badge">Свежий улов</div>
                <div className="hero-card-main">
                  <Fish size={56} strokeWidth={1.5} />
                </div>
                <p>Подборка дня с лучшими предложениями по цене и качеству.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <div className="feature-grid">
            {features.map((f) => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon">
                  <f.icon size={32} strokeWidth={1.5} />
                </div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="featured-products">
        <div className="container">
          <h2>Популярное</h2>
          {isLoading ? (
            <Skeleton variant="product-grid" count={6} />
          ) : products.length > 0 ? (
            <>
              <div className="products-grid">
                {products.map(product => (
                  <TiltCard key={product.id} className="product-card" tiltAmount={5}>
                  <Link to={`/product/${product.id}`} className="product-card__link">
                    {product.imageUrl && (
                      <img decoding="async" src={product.imageUrl} alt={product.name} loading="lazy" />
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
                  </TiltCard>
                ))}
              </div>
              <Link to="/catalog" className="btn-secondary">Все товары</Link>
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}

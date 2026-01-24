import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import './Home.css';

export default function Home() {
  const { data: products } = useQuery({
    queryKey: ['featured-products'],
      queryFn: async () => {
      const response = await api.get('/products?pageSize=6');
      return response.data.products;
    }
  });

  return (
    <div className="home">
      <section className="hero">
        <div className="container">
          <h1>Добро пожаловать в Дельта</h1>
          <p className="hero-subtitle">Свежая рыба и морепродукты с доставкой по всей России</p>
          <Link to="/catalog" className="btn-primary">Перейти в каталог</Link>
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
            <h2>Популярные товары</h2>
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
            <Link to="/catalog" className="btn-secondary">Смотреть все товары</Link>
          </div>
        </section>
      )}
    </div>
  );
}


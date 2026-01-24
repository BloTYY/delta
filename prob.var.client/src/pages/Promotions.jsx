import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import './Promotions.css';

export default function Promotions() {
  const { data: promotions, isLoading } = useQuery({
    queryKey: ['promotions'],
    queryFn: async () => {
      const response = await api.get('/promotions/active');
      return response.data;
    }
  });

  const { data: productOfMonth } = useQuery({
    queryKey: ['product-of-month'],
    queryFn: async () => {
      try {
        const response = await api.get('/promotions/product-of-month');
        return response.data;
      } catch (error) {
        return null;
      }
    }
  });

  const { data: superDiscounts } = useQuery({
    queryKey: ['super-discounts'],
    queryFn: async () => {
      try {
        const response = await api.get('/promotions/super-discounts');
        return response.data;
      } catch (error) {
        return [];
      }
    }
  });

  if (isLoading) {
    return (
      <div className="promotions">
        <div className="container">
          <div className="loading">Загрузка акций...</div>
        </div>
      </div>
    );
  }

  const getPromotionTypeLabel = (type) => {
    const labels = {
      'ProductOfMonth': 'Товар месяца',
      'SuperDiscount': 'Супер-скидка',
      'Accumulative': 'Накопительная акция',
      'Seasonal': 'Сезонная акция',
      'SpecialOffer': 'Специальное предложение'
    };
    return labels[type] || type;
  };

  return (
    <div className="promotions">
      <div className="container">
        <h1>Акции и специальные предложения</h1>

        {productOfMonth && (
          <section className="product-of-month-section">
            <h2>🎯 Товар месяца</h2>
            <div className="product-of-month-card">
              {productOfMonth.product && (
                <Link to={`/product/${productOfMonth.product.id}`} className="product-link">
                  {productOfMonth.product.imageUrl && (
                    <img src={productOfMonth.product.imageUrl} alt={productOfMonth.product.name} />
                  )}
                  <div className="product-info">
                    <h3>{productOfMonth.product.name}</h3>
                    {productOfMonth.product.description && (
                      <p>{productOfMonth.product.description}</p>
                    )}
                    <div className="price-section">
                      {productOfMonth.product.discountPrice ? (
                        <>
                          <span className="old-price">{productOfMonth.product.price} ₽</span>
                          <span className="new-price">{productOfMonth.product.discountPrice} ₽</span>
                        </>
                      ) : (
                        <span className="price">{productOfMonth.product.price} ₽</span>
                      )}
                    </div>
                  </div>
                </Link>
              )}
              {productOfMonth.description && (
                <div className="promotion-description">
                  <p>{productOfMonth.description}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {superDiscounts && superDiscounts.length > 0 && (
          <section className="super-discounts-section">
            <h2>🔥 Супер-скидки</h2>
            <div className="super-discounts-grid">
              {superDiscounts.map(promotion => (
                <div key={promotion.id} className="super-discount-card">
                  {promotion.product && (
                    <Link to={`/product/${promotion.product.id}`}>
                      {promotion.product.imageUrl && (
                        <img src={promotion.product.imageUrl} alt={promotion.product.name} />
                      )}
                      <div className="discount-badge">
                        {promotion.discountPercent && (
                          <span>-{promotion.discountPercent}%</span>
                        )}
                        {promotion.discountAmount && (
                          <span>-{promotion.discountAmount} ₽</span>
                        )}
                      </div>
                      <h3>{promotion.product.name}</h3>
                      <div className="price-section">
                        <span className="old-price">{promotion.product.price} ₽</span>
                        {promotion.product.discountPrice && (
                          <span className="new-price">{promotion.product.discountPrice} ₽</span>
                        )}
                      </div>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="all-promotions-section">
          <h2>Все акции</h2>
          {promotions && promotions.length > 0 ? (
            <div className="promotions-grid">
              {promotions.map(promotion => (
                <div key={promotion.id} className="promotion-card">
                  {promotion.imageUrl && (
                    <img src={promotion.imageUrl} alt={promotion.title} />
                  )}
                  <div className="promotion-content">
                    <div className="promotion-type">{getPromotionTypeLabel(promotion.type)}</div>
                    <h3>{promotion.title}</h3>
                    {promotion.description && (
                      <p>{promotion.description}</p>
                    )}
                    {promotion.product && (
                      <Link to={`/product/${promotion.product.id}`} className="btn-primary">
                        Смотреть товар
                      </Link>
                    )}
                    <div className="promotion-dates">
                      <span>До {new Date(promotion.endDate).toLocaleDateString('ru-RU')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>В данный момент активных акций нет</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getActivePromotions, getProductOfMonth, getSuperDiscounts } from '../services/firebase';
import './Promotions.css';

export default function Promotions() {
  const { data: promotions, isLoading } = useQuery({
    queryKey: ['promotions'],
    queryFn: getActivePromotions,
  });

  const { data: productOfMonth } = useQuery({
    queryKey: ['product-of-month'],
    queryFn: getProductOfMonth,
  });

  const { data: superDiscounts } = useQuery({
    queryKey: ['super-discounts'],
    queryFn: getSuperDiscounts,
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

  const getDiscountPercent = (product) => {
    const price = Number(product?.price) || 0;
    const discountPrice = Number(product?.discountPrice) || 0;
    if (!(price > 0 && discountPrice > 0 && discountPrice < price)) return 0;
    return Math.round((1 - discountPrice / price) * 100);
  };

  return (
    <div className="promotions">
      <div className="container">
        <h1>Акции и специальные предложения</h1>

        {productOfMonth && (
          <section className="product-of-month-section">
            <h2>🎯 Товар месяца</h2>
            <div className="product-of-month-card">
              <Link to={`/product/${productOfMonth.id}`} className="product-link">
                {productOfMonth.imageUrl && <img src={productOfMonth.imageUrl} alt={productOfMonth.name} />}
                <div className="product-info">
                  <h3>{productOfMonth.name}</h3>
                  {productOfMonth.description && <p>{productOfMonth.description}</p>}
                  <div className="price-section">
                    {(() => {
                      const percent = getDiscountPercent(productOfMonth);
                      const price = Number(productOfMonth.price) || 0;
                      const discountPrice = Number(productOfMonth.discountPrice) || 0;
                      const hasValidDiscount = percent > 0 && discountPrice > 0;
                      return hasValidDiscount ? (
                        <>
                          <span className="old-price">{price} ₽</span>
                          <span className="new-price">{discountPrice} ₽</span>
                        </>
                      ) : (
                        <span className="price">{price} ₽</span>
                      );
                    })()}
                  </div>
                </div>
              </Link>
            </div>
          </section>
        )}

        {superDiscounts && superDiscounts.length > 0 && (
          <section className="super-discounts-section">
            <h2>🔥 Супер-скидки</h2>
            <div className="super-discounts-grid">
              {superDiscounts.map((product) => {
                const percent = getDiscountPercent(product);
                return (
                  <div key={product.id} className="super-discount-card">
                    <Link to={`/product/${product.id}`}>
                      {product.imageUrl && <img src={product.imageUrl} alt={product.name} />}
                      <div className="discount-badge">
                        {percent > 0 && <span>-{percent}%</span>}
                      </div>
                      <h3>{product.name}</h3>
                      <div className="price-section">
                        <span className="old-price">{Number(product.price) || 0} ₽</span>
                        {product.discountPrice && percent > 0 && (
                          <span className="new-price">{Number(product.discountPrice)} ₽</span>
                        )}
                      </div>
                    </Link>
                  </div>
                );
              })}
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

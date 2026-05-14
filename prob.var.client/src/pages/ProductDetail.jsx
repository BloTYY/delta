import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getProductById } from '../services/firebase';
import { useState } from 'react';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => getProductById(id),
  });

  const addToCart = () => {
    if (!product) return;
  
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.productId === product.id);
    const maxStock = typeof product.stockQuantity === 'number' && product.stockQuantity > 0
      ? product.stockQuantity
      : Infinity;

    if (existingItem) {
      const nextQty = Math.min(existingItem.quantity + quantity, maxStock);
      existingItem.quantity = nextQty;
    } else {
      const initialQty = Math.min(quantity, maxStock);
      cart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        discountPrice: product.discountPrice,
        imageUrl: product.imageUrl,
        stockQuantity: product.stockQuantity,
        quantity: initialQty,
      });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    navigate('/cart');
  };

  if (isLoading) return <div className="loading">Загрузка...</div>;
  if (!product) return <div>Товар не найден</div>;

  return (
    <div className="product-detail">
      <div className="container">
        <div className="product-content">
          <div className="product-image">
            {(product.stockQuantity ?? 0) <= 0 ? (
              <div className="outofstock-placeholder outofstock-placeholder--large">
                <span className="outofstock-placeholder__dash">−</span>
              </div>
            ) : product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} />
            ) : (
              <div className="product-image-empty">Нет фото</div>
            )}
          </div>
          <div className="product-info">
            <h1>{product.name}</h1>
            {product.description && <p className="description">{product.description}</p>}
            
            <div className="product-meta">
              {product.category && <span className="badge">Категория: {product.category}</span>}
              {product.fishType && <span className="badge">Вид: {product.fishType}</span>}
              {product.origin && <span className="badge">Происхождение: {product.origin}</span>}
            </div>

            <div className="price-section">
              {(() => {
                const price = Number(product.price) || 0;
                const discountPrice = Number(product.discountPrice);
                const hasValidDiscount = price > 0 && discountPrice > 0 && discountPrice < price;
                return hasValidDiscount ? (
                  <>
                    <span className="old-price">{price.toLocaleString('ru-RU')} ₽</span>
                    <span className="new-price">{discountPrice.toLocaleString('ru-RU')} ₽</span>
                  </>
                ) : (
                  <span className="price">{price.toLocaleString('ru-RU')} ₽</span>
                );
              })()}
            </div>

            <div className="stock-info">
              {product.stockQuantity > 0 ? (
                <span className="in-stock">В наличии ({product.stockQuantity} шт.)</span>
              ) : (
                <span className="out-of-stock">Нет в наличии</span>
              )}
            </div>

            <div className="add-to-cart-section">
              <div className="quantity-selector">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                <span>{quantity}</span>
                <button
                  onClick={() =>
                    setQuantity((prev) => {
                      const maxStock = typeof product.stockQuantity === 'number' && product.stockQuantity > 0
                        ? product.stockQuantity
                        : prev + 1;
                      return Math.min(prev + 1, maxStock);
                    })
                  }
                >
                  +
                </button>
              </div>
              <button
                onClick={addToCart}
                disabled={product.stockQuantity === 0}
                className="btn-add-to-cart"
              >
                Добавить в корзину
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

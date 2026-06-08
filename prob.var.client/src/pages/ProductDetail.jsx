import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getProductById } from '../services/firebase';
import { useState } from 'react';
import { ShoppingCart, Check, Scale } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { useCompare } from '../contexts/CompareContext';
import { Skeleton } from '../components/ui';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { add: addCompare, remove: removeCompare, isCompared } = useCompare();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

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
    window.dispatchEvent(new Event('cart-change'));
    addToast(`${product.name} добавлен в корзину`, 'success');
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="product-detail">
        <div className="container">
          <Skeleton variant="product-detail" />
        </div>
      </div>
    );
  }
  if (!product) {
    return (
      <div className="product-detail">
        <div className="container">
          <div className="info-card" style={{ textAlign: 'center' }}>
            <h2>Товар не найден</h2>
            <p>Проверьте ссылку или вернитесь в каталог.</p>
          </div>
        </div>
      </div>
    );
  }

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
              <img decoding="async" src={product.imageUrl} alt={product.name} />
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
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Уменьшить">
                  −
                </button>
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
                  aria-label="Увеличить"
                >
                  +
                </button>
              </div>
              <button
                onClick={addToCart}
                disabled={product.stockQuantity === 0 || added}
                className="btn-primary btn-add-to-cart"
              >
                {added ? <Check size={16} /> : <ShoppingCart size={16} />}
                {added ? 'Добавлено' : 'Добавить в корзину'}
              </button>
              <button
                type="button"
                className={`btn-compare ${isCompared(product.id) ? 'active' : ''}`}
                onClick={() => {
                  if (isCompared(product.id)) {
                    removeCompare(product.id);
                    addToast('Удалено из сравнения', 'info');
                  } else {
                    addCompare({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      discountPrice: product.discountPrice,
                      imageUrl: product.imageUrl,
                      category: product.category,
                      fishType: product.fishType,
                      stockQuantity: product.stockQuantity,
                    });
                    addToast('Добавлено в сравнение', 'success');
                  }
                }}
              >
                <Scale size={18} />
                {isCompared(product.id) ? 'В сравнении' : 'Сравнить'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

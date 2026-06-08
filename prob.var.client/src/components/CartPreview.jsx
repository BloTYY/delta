import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag } from 'lucide-react';

function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

export default function CartPreview({ children }) {
  const [cart, setCart] = useState(getCart);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onStorage = () => setCart(getCart());
    window.addEventListener('storage', onStorage);
    const onCartChange = () => setCart(getCart());
    window.addEventListener('cart-change', onCartChange);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('cart-change', onCartChange);
    };
  }, []);

  const total = cart.reduce((sum, item) => {
    const price = Number(item.discountPrice) || Number(item.price) || 0;
    return sum + price * (parseInt(item.quantity, 10) || 0);
  }, 0);

  return (
    <div
      className="cart-preview-wrap"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      {children}
      {isOpen && cart.length > 0 && (
        <div className="cart-preview">
          <div className="cart-preview__header">
            <span className="cart-preview__title">
              <ShoppingBag size={16} />
              Корзина ({cart.length})
            </span>
            <button type="button" className="cart-preview__close" onClick={() => setIsOpen(false)}>
              <X size={14} />
            </button>
          </div>
          <div className="cart-preview__items">
            {cart.slice(0, 5).map((item) => (
              <div key={item.productId} className="cart-preview__item">
                {item.imageUrl && (
                  <img decoding="async" src={item.imageUrl} alt={item.name} className="cart-preview__thumb" loading="lazy" />
                )}
                <div className="cart-preview__info">
                  <span className="cart-preview__name">{item.name}</span>
                  <span className="cart-preview__qty">{item.quantity} шт.</span>
                </div>
                <span className="cart-preview__price">
                  {(
                    (Number(item.discountPrice) || Number(item.price) || 0) *
                    (parseInt(item.quantity, 10) || 0)
                  ).toLocaleString('ru-RU')} ₽
                </span>
              </div>
            ))}
            {cart.length > 5 && (
              <div className="cart-preview__more">+{cart.length - 5} товаров</div>
            )}
          </div>
          <div className="cart-preview__footer">
            <div className="cart-preview__total">
              <span>Итого:</span>
              <strong>{total.toLocaleString('ru-RU')} ₽</strong>
            </div>
            <div className="cart-preview__actions">
              <Link to="/cart" className="btn-secondary" onClick={() => setIsOpen(false)}>
                Корзина
              </Link>
              <Link to="/checkout" className="btn-primary" onClick={() => setIsOpen(false)}>
                Оформить
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

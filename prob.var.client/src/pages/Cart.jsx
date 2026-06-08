import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { EmptyState } from '../components/ui';
import { useToast } from '../contexts/ToastContext';
import './Cart.css';

export default function Cart() {
  const { addToast } = useToast();
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          setCart(parsed);
        }
      }
    } catch {
      localStorage.removeItem('cart');
      setCart([]);
    }
  }, []);

  const updateCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    window.dispatchEvent(new Event('cart-change'));
  };

  const removeItem = (productId) => {
    const item = cart.find((i) => i.productId === productId);
    const newCart = cart.filter((i) => i.productId !== productId);
    updateCart(newCart);
    if (item) addToast(`${item.name} удалён из корзины`, 'info');
  };

  const updateQuantity = (productId, quantity) => {
    const item = cart.find((x) => x.productId === productId);
    if (!item) return;

    const maxStock =
      typeof item.stockQuantity === 'number' && item.stockQuantity > 0
        ? item.stockQuantity
        : Infinity;

    if (quantity <= 0) {
      removeItem(productId);
      return;
    }

    const safeQuantity = Math.min(quantity, maxStock);

    const newCart = cart.map((x) =>
      x.productId === productId ? { ...x, quantity: safeQuantity } : x
    );
    updateCart(newCart);
  };

  const total = cart.reduce((sum, item) => {
    const price = Number(item.discountPrice) || Number(item.price) || 0;
    const qty = Math.max(0, parseInt(item.quantity, 10) || 0);
    return sum + price * qty;
  }, 0);

  if (cart.length === 0) {
    return (
      <div className="cart">
        <div className="container">
          <h1 className="page-header">Корзина</h1>
          <EmptyState
            icon="cart"
            title="Ваша корзина пуста"
            description="Добавьте товары из каталога, чтобы начать покупки"
            action={<Link to="/catalog" className="btn-primary">Перейти в каталог</Link>}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="cart">
      <div className="container">
        <h1 className="page-header">Корзина</h1>
        <div className="cart-items">
          {cart.map((item) => (
            <div key={item.productId} className="cart-item">
              {item.imageUrl && (
                <img decoding="async" src={item.imageUrl} alt={item.name} loading="lazy" />
              )}
              <div className="item-info">
                <h3>{item.name}</h3>
                <div className="item-price">
                  {(Number(item.discountPrice) || Number(item.price) || 0).toLocaleString('ru-RU')} ₽
                </div>
              </div>
              <div className="item-quantity">
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  aria-label="Уменьшить"
                >
                  <Minus size={14} />
                </button>
                <span>{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  aria-label="Увеличить"
                >
                  <Plus size={14} />
                </button>
              </div>
              <div className="item-total">
                {(
                  (Number(item.discountPrice) || Number(item.price) || 0) *
                  (parseInt(item.quantity, 10) || 0)
                ).toLocaleString('ru-RU')} ₽
              </div>
              <button
                onClick={() => removeItem(item.productId)}
                className="btn-remove"
                aria-label="Удалить"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        <div className="cart-summary">
          <div className="total">
            <strong>Итого: {total.toLocaleString('ru-RU')} ₽</strong>
          </div>
          <button onClick={() => navigate('/checkout')} className="btn-primary btn-checkout">
            Оформить заказ
          </button>
        </div>
      </div>
    </div>
  );
}

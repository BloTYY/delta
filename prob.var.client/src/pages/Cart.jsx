import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Cart.css';

export default function Cart() {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  const updateCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const removeItem = (productId) => {
    const newCart = cart.filter(item => item.productId !== productId);
    updateCart(newCart);
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    const newCart = cart.map(item =>
      item.productId === productId ? { ...item, quantity } : item
    );
    updateCart(newCart);
  };

  const total = cart.reduce((sum, item) => {
    const price = item.discountPrice || item.price;
    return sum + price * item.quantity;
  }, 0);

  if (cart.length === 0) {
    return (
      <div className="cart">
        <div className="container">
          <h1>Корзина</h1>
          <div className="empty-cart">
            <div className="empty-icon">🛒</div>
            <h2>Ваша корзина пуста</h2>
            <p>Добавьте товары из каталога, чтобы начать покупки</p>
            <Link to="/catalog" className="btn-primary">Перейти в каталог</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart">
      <div className="container">
        <h1>Корзина</h1>
        <div className="cart-items">
          {cart.map(item => (
            <div key={item.productId} className="cart-item">
              {item.imageUrl && (
                <img src={item.imageUrl} alt={item.name} />
              )}
              <div className="item-info">
                <h3>{item.name}</h3>
                <div className="item-price">
                  {(item.discountPrice || item.price)} ₽
                </div>
              </div>
              <div className="item-quantity">
                <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
              </div>
              <div className="item-total">
                {(item.discountPrice || item.price) * item.quantity} ₽
              </div>
              <button onClick={() => removeItem(item.productId)} className="btn-remove">×</button>
            </div>
          ))}
        </div>
        <div className="cart-summary">
          <div className="total">
            <strong>Итого: {total} ₽</strong>
          </div>
          <button onClick={() => navigate('/checkout')} className="btn-checkout">
            Оформить заказ
          </button>
        </div>
      </div>
    </div>
  );
}


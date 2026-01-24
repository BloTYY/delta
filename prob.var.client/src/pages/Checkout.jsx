import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import './Checkout.css';

export default function Checkout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [formData, setFormData] = useState({
    deliveryAddress: '',
    deliveryCity: '',
    deliveryPostalCode: '',
    paymentMethod: 'card' // card, wallet, installment, other
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  if (!user) {
    navigate('/login');
    return null;
  }

  if (cart.length === 0) {
    return (
      <div className="checkout">
        <div className="container">
          <div className="info-card">
            <div className="empty-icon">🛒</div>
            <h2>Корзина пуста</h2>
            <p>Добавьте товары в корзину перед оформлением заказа.</p>
          </div>
        </div>
      </div>
    );
  }

  const total = cart.reduce((sum, item) => {
    const price = item.discountPrice || item.price;
    return sum + price * item.quantity;
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const orderData = {
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        })),
        deliveryAddress: formData.deliveryAddress,
        deliveryCity: formData.deliveryCity,
        deliveryPostalCode: formData.deliveryPostalCode,
        paymentMethod: formData.paymentMethod
      };
      const response = await api.post('/orders', orderData);
      localStorage.removeItem('cart');
      navigate(`/order/${response.data.orderId}`);
    } catch (error) {
      alert('Ошибка при оформлении заказа: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout">
      <div className="container">
        <h1>Оформление заказа</h1>
        <div className="checkout-content">
          <form onSubmit={handleSubmit} className="checkout-form">
            <h2>Адрес доставки</h2>
            <input
              type="text"
              placeholder="Адрес"
              value={formData.deliveryAddress}
              onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Город"
              value={formData.deliveryCity}
              onChange={(e) => setFormData({ ...formData, deliveryCity: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Почтовый индекс"
              value={formData.deliveryPostalCode}
              onChange={(e) => setFormData({ ...formData, deliveryPostalCode: e.target.value })}
              required
            />
            
            <h2>Способ оплаты</h2>
            <div className="payment-methods">
              <label className={`payment-method ${formData.paymentMethod === 'card' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={formData.paymentMethod === 'card'}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                />
                <span>💳 Банковская карта</span>
              </label>
              <label className={`payment-method ${formData.paymentMethod === 'wallet' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="wallet"
                  checked={formData.paymentMethod === 'wallet'}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                />
                <span>💼 Онлайн-кошелек</span>
              </label>
              <label className={`payment-method ${formData.paymentMethod === 'installment' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="installment"
                  checked={formData.paymentMethod === 'installment'}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                />
                <span>📅 Рассрочка</span>
              </label>
              <label className={`payment-method ${formData.paymentMethod === 'other' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="other"
                  checked={formData.paymentMethod === 'other'}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                />
                <span>🔄 Другое</span>
              </label>
            </div>
            
            <button type="submit" disabled={loading} className="btn-submit">
              {loading ? 'Оформление...' : 'Оформить заказ'}
            </button>
          </form>
          <div className="order-summary">
            <h2>Итого</h2>
            <div className="summary-items">
              {cart.map(item => (
                <div key={item.productId} className="summary-item">
                  <span>{item.name} × {item.quantity}</span>
                  <span>{(item.discountPrice || item.price) * item.quantity} ₽</span>
                </div>
              ))}
            </div>
            <div className="summary-total">
              <strong>Итого: {total} ₽</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { createOrder } from '../services/firebase';
import DeliveryPointPicker from '../components/DeliveryPointPicker';
import './Checkout.css';

export default function Checkout() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [formData, setFormData] = useState({
    deliveryAddress: '',
    deliveryCity: '',
    deliveryPostalCode: '',
    paymentMethod: 'card', // предпочтение: card | sbp (фиксируется в заказе)
  });
  const [deliveryPin, setDeliveryPin] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  const applyGeocodedAddress = useCallback((fields) => {
    setFormData((prev) => ({
      ...prev,
      ...(fields.deliveryAddress?.trim() ? { deliveryAddress: fields.deliveryAddress.trim() } : {}),
      ...(fields.deliveryCity?.trim() ? { deliveryCity: fields.deliveryCity.trim() } : {}),
      ...(fields.deliveryPostalCode && /^\d{6}$/.test(String(fields.deliveryPostalCode))
        ? { deliveryPostalCode: String(fields.deliveryPostalCode) }
        : {}),
    }));
  }, []);

  if (authLoading) {
    return (
      <div className="checkout">
        <div className="container">
          <div className="loading">Загрузка...</div>
        </div>
      </div>
    );
  }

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
    const price = Number(item.discountPrice) || Number(item.price) || 0;
    const qty = Math.max(0, parseInt(item.quantity, 10) || 0);
    return sum + price * qty;
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const addr = formData.deliveryAddress?.trim() || '';
    const city = formData.deliveryCity?.trim() || '';
    const postal = formData.deliveryPostalCode?.trim() || '';
    if (!addr || addr.length < 5) {
      alert('Укажите полный адрес (не менее 5 символов)');
      return;
    }
    if (!city || city.length < 2) {
      alert('Укажите город');
      return;
    }
    if (!/^\d{6}$/.test(postal)) {
      alert('Почтовый индекс должен содержать 6 цифр');
      return;
    }
    if (
      !deliveryPin ||
      typeof deliveryPin.lat !== 'number' ||
      typeof deliveryPin.lng !== 'number' ||
      !Number.isFinite(deliveryPin.lat) ||
      !Number.isFinite(deliveryPin.lng)
    ) {
      alert('Укажите точку доставки на карте (нажмите на нужное место)');
      return;
    }
    setLoading(true);
    try {
      const { orderId } = await createOrder(user.uid, {
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: Math.max(1, parseInt(item.quantity, 10) || 1),
        })),
        deliveryAddress: addr,
        deliveryCity: city,
        deliveryPostalCode: postal,
        paymentMethod: formData.paymentMethod,
        deliveryLatitude: deliveryPin.lat,
        deliveryLongitude: deliveryPin.lng,
      });
      localStorage.removeItem('cart');
      navigate(`/order/${orderId}`);
    } catch (error) {
      alert('Ошибка при оформлении заказа: ' + (error?.message ?? error));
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
            <p className="checkout-address-hint">
              Сначала отметьте точку на карте — адрес, город и индекс подставятся сами. При необходимости
              отредактируйте поля ниже.
            </p>

            <DeliveryPointPicker
              value={deliveryPin}
              onChange={setDeliveryPin}
              onGeocodedFields={applyGeocodedAddress}
            />

            <h3 className="checkout-address-subtitle">Детали адреса</h3>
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
              placeholder="Почтовый индекс (6 цифр)"
              value={formData.deliveryPostalCode}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  deliveryPostalCode: e.target.value.replace(/\D/g, '').slice(0, 6),
                })
              }
              required
              maxLength={6}
              pattern="\d{6}"
              title="Введите 6 цифр"
            />

            <h2>Предпочитаемый способ оплаты</h2>
            <p className="checkout-payment-hint">
              Выбор сохраняется в заказе. Онлайн-оплата через ЮKassa не подключена — оплату согласуйте с
              магазином (наличные при получении, перевод по реквизитам и т.д.).
            </p>
            <div className="payment-methods">
              <label className={`payment-method ${formData.paymentMethod === 'card' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={formData.paymentMethod === 'card'}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                />
                <span>Банковская карта (Visa, Mastercard, МИР)</span>
              </label>
              <label className={`payment-method ${formData.paymentMethod === 'sbp' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="sbp"
                  checked={formData.paymentMethod === 'sbp'}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                />
                <span>СБП — оплата через приложение банка</span>
              </label>
            </div>

            <button type="submit" disabled={loading} className="btn-submit">
              {loading ? 'Оформление...' : 'Оформить заказ'}
            </button>
          </form>
          <div className="order-summary">
            <h2>Итого</h2>
            <div className="summary-items">
              {cart.map((item) => (
                <div key={item.productId} className="summary-item">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>
                    {(
                      (Number(item.discountPrice) || Number(item.price) || 0) *
                      (parseInt(item.quantity, 10) || 0)
                    ).toLocaleString('ru-RU')}{' '}
                    ₽
                  </span>
                </div>
              ))}
            </div>
            <div className="summary-total">
              <strong>Итого: {total.toLocaleString('ru-RU')} ₽</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

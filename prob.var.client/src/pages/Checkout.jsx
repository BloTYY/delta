import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { createOrder } from '../services/firebase';
import { Spinner, EmptyState } from '../components/ui';

const DeliveryPointPicker = lazy(() => import('../components/DeliveryPointPicker'));
import './Checkout.css';

export default function Checkout() {
  const { user, loading: authLoading } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [formData, setFormData] = useState({
    deliveryAddress: '',
    deliveryCity: '',
    deliveryPostalCode: '',
    paymentMethod: 'card',
  });
  const [deliveryPin, setDeliveryPin] = useState(null);
  const [loading, setLoading] = useState(false);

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
          <Spinner />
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
          <EmptyState
            icon="cart"
            title="Корзина пуста"
            description="Добавьте товары в корзину перед оформлением заказа."
          />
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
      addToast('Укажите полный адрес (не менее 5 символов)', 'warning');
      return;
    }
    if (!city || city.length < 2) {
      addToast('Укажите город', 'warning');
      return;
    }
    if (!/^\d{6}$/.test(postal)) {
      addToast('Почтовый индекс должен содержать 6 цифр', 'warning');
      return;
    }
    if (
      !deliveryPin ||
      typeof deliveryPin.lat !== 'number' ||
      typeof deliveryPin.lng !== 'number' ||
      !Number.isFinite(deliveryPin.lat) ||
      !Number.isFinite(deliveryPin.lng)
    ) {
      addToast('Укажите точку доставки на карте', 'warning');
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
      window.dispatchEvent(new Event('cart-change'));
      navigate(`/order/${orderId}`);
    } catch (error) {
      addToast('Ошибка при оформлении заказа: ' + (error?.message ?? error), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout">
      <div className="container">
        <h1 className="page-header">Оформление заказа</h1>
        <div className="checkout-content">
          <form onSubmit={handleSubmit} className="checkout-form">
            <h2>Адрес доставки</h2>
            <p className="checkout-address-hint">
              Сначала отметьте точку на карте — адрес, город и индекс подставятся сами. При необходимости
              отредактируйте поля ниже.
            </p>

            <Suspense fallback={<Spinner size="sm" text="Загрузка карты..." />}>
              <DeliveryPointPicker
                value={deliveryPin}
                onChange={setDeliveryPin}
                onGeocodedFields={applyGeocodedAddress}
              />
            </Suspense>

            <h3 className="checkout-address-subtitle">Детали адреса</h3>
            <div className="field">
              <input
                id="checkout-address"
                type="text"
                placeholder=" "
                value={formData.deliveryAddress}
                readOnly
                required
              />
              <label htmlFor="checkout-address">Адрес доставки</label>
            </div>
            <div className="field">
              <input
                id="checkout-city"
                type="text"
                placeholder=" "
                value={formData.deliveryCity}
                readOnly
                required
              />
              <label htmlFor="checkout-city">Город</label>
            </div>
            <div className="field">
              <input
                id="checkout-postal"
                type="text"
                placeholder=" "
                value={formData.deliveryPostalCode}
                readOnly
                required
                maxLength={6}
                pattern="\d{6}"
                title="Введите 6 цифр"
              />
              <label htmlFor="checkout-postal">Почтовый индекс (6 цифр)</label>
            </div>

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
                <CreditCard size={20} />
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
                <Smartphone size={20} />
                <span>СБП — оплата через приложение банка</span>
              </label>
            </div>

            <button type="submit" disabled={loading} className="btn-primary btn-submit">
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

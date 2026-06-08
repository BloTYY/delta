import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Send } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { createSupportRequest } from '../services/firebase';
import { sendSupportEmail, isEmailJsConfigured } from '../services/emailjs';
import { EmptyState } from '../components/ui';
import './Support.css';

export default function Support() {
  const { user, loading: authLoading } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [orderNumber, setOrderNumber] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [result, setResult] = useState({ type: '', text: '' });
  const [lastSent, setLastSent] = useState({ orderNumber: '', message: '' });

  if (authLoading) {
    return (
      <div className="support">
        <div className="container">
          <EmptyState
            icon="alert"
            title="Проверка авторизации..."
            description=""
          />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="support">
        <div className="container">
          <EmptyState
            icon="alert"
            title="Нужно войти"
            description="Чтобы оставить обращение, пожалуйста войдите в аккаунт."
            action={
              <button type="button" className="btn-primary" onClick={() => navigate('/login')}>
                <LogIn size={16} />
                Войти
              </button>
            }
          />
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult({ type: '', text: '' });
    const trimmedMessage = message.trim();
    if (trimmedMessage.length < 10) {
      setResult({ type: 'error', text: 'Опишите обращение подробнее (минимум 10 символов).' });
      return;
    }

    setSending(true);
    try {
      await createSupportRequest(user.uid, { message: trimmedMessage, orderNumber: orderNumber.trim() || null });
      setLastSent({ orderNumber: orderNumber.trim(), message: trimmedMessage });
      setMessage('');
      setOrderNumber('');
      setResult({ type: 'success', text: 'Обращение сохранено. Вы можете отправить его на почту поддержки.' });
    } catch (err) {
      setResult({ type: 'error', text: err?.message || 'Ошибка отправки обращения' });
    } finally {
      setSending(false);
    }
  };

  const handleSendEmail = async () => {
    if (!lastSent.message) {
      setResult({ type: 'error', text: 'Сначала сохраните обращение.' });
      return;
    }
    if (!isEmailJsConfigured()) {
      setResult({ type: 'error', text: 'EmailJS не настроен. Обратитесь к администратору.' });
      return;
    }
    setEmailSending(true);
    try {
      await sendSupportEmail({
        name: [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email,
        email: user.email,
        orderNumber: lastSent.orderNumber,
        message: lastSent.message,
      });
      setResult({ type: 'success', text: 'Письмо успешно отправлено на почту поддержки.' });
      addToast('Письмо отправлено', 'success');
    } catch (err) {
      setResult({ type: 'error', text: err?.message || 'Не удалось отправить письмо' });
      addToast('Ошибка отправки письма', 'error');
    } finally {
      setEmailSending(false);
    }
  };

  return (
    <div className="support">
      <div className="container">
        <div className="support-card">
          <h1 className="page-header">Поддержка</h1>
          <p className="support-subtitle">Опишите проблему или вопрос — мы поможем.</p>

          <form onSubmit={handleSubmit} className="support-form">
            <label>
              <span className="support-label">Номер заказа (необязательно)</span>
              <input
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="Напр. ORD-20260313-ABCD"
                className="support-input"
              />
            </label>

            <label>
              <span className="support-label">Текст обращения</span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Напишите, что случилось и чего вы ждёте от решения."
                className="support-textarea"
                rows={6}
              />
            </label>

            {result.text && (
              <p className={`support-message support-message--${result.type}`}>{result.text}</p>
            )}

            <div className="support-actions">
              <button type="submit" className="btn-primary" disabled={sending}>
                {sending ? 'Сохраняем...' : 'Сохранить обращение'}
              </button>
              <button
                type="button"
                className={`btn-secondary ${result.type === 'success' ? '' : 'btn-disabled'}`}
                onClick={handleSendEmail}
                disabled={emailSending || result.type !== 'success'}
              >
                <Send size={16} />
                {emailSending ? 'Отправка...' : 'Отправить на почту'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

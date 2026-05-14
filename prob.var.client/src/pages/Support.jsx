import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { createSupportRequest } from '../services/firebase';
import './Support.css';

export default function Support() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orderNumber, setOrderNumber] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState({ type: '', text: '' });
  const [lastSent, setLastSent] = useState({ orderNumber: '', message: '' });

  if (!user) {
    return (
      <div className="support">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon">🔒</div>
            <h2>Нужно войти</h2>
            <p>Чтобы оставить обращение, пожалуйста войдите в аккаунт.</p>
            <button type="button" className="btn-primary" onClick={() => navigate('/login')}>
              Войти
            </button>
          </div>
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
      setResult({ type: 'success', text: 'Обращение сохранено. Нажмите “Отправить на почту”, чтобы отправить письмо.' });
    } catch (err) {
      setResult({ type: 'error', text: err?.message || 'Ошибка отправки обращения' });
    } finally {
      setSending(false);
    }
  };

  const buildMailto = () => {
    const to = 'lackyneon228@gmail.com';
    const subject = encodeURIComponent('Обращение в поддержку — Дельта');
    const body = encodeURIComponent(
      [
        `UID: ${user.uid}`,
        `Email: ${user.email}`,
        lastSent.orderNumber ? `Номер заказа: ${lastSent.orderNumber}` : null,
        '',
        lastSent.message || '',
      ]
        .filter(Boolean)
        .join('\n')
    );
    return `mailto:${to}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="support">
      <div className="container">
        <div className="support-card">
          <h1>Поддержка</h1>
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
              <a
                className={`btn-secondary ${result.type === 'success' ? '' : 'btn-disabled'}`}
                href={result.type === 'success' ? buildMailto() : undefined}
                onClick={(e) => {
                  if (result.type !== 'success') e.preventDefault();
                }}
              >
                Отправить на почту
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './ForgotPassword.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError('Введите email');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Некорректный формат email');
      return;
    }
    setLoading(true);
    const result = await resetPassword(trimmedEmail);
    setLoading(false);
    if (result.success) {
      setSuccess(true);
      setEmail('');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="forgot-password">
      <div className="container">
        <div className="forgot-password-form">
          <h1>Восстановление пароля</h1>
          <p className="forgot-password-hint">
            Введите email, указанный при регистрации. На почту придёт ссылка для сброса пароля.
          </p>
          {error && <div className="error">{error}</div>}
          {success && (
            <div className="success">
              Письмо отправлено! Проверьте почту и перейдите по ссылке для установки нового пароля.
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={success}
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Отправка...' : 'Отправить ссылку'}
            </button>
          </form>
          <p>
            Вспомнили пароль? <Link to="/login">Войти</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './ResetPassword.css';
import { CheckCircle } from 'lucide-react';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode');
  const mode = searchParams.get('mode');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [invalidLink, setInvalidLink] = useState(false);
  const { confirmResetPassword } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!oobCode || mode !== 'resetPassword') {
      setInvalidLink(true);
    }
  }, [oobCode, mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Пароль должен быть не менее 6 символов');
      return;
    }
    if (password !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }
    setLoading(true);
    const result = await confirmResetPassword(oobCode, password);
    setLoading(false);
    if (result.success) {
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } else {
      setError(result.error);
    }
  };

  if (invalidLink) {
    return (
      <div className="reset-password">
        <div className="container">
          <div className="reset-password-form reset-password-form--error">
            <h1>Ссылка недействительна</h1>
            <p>Ссылка для сброса пароля устарела или неверна. Запросите новый сброс пароля.</p>
            <Link to="/forgot-password" className="btn-reset-primary">
              Восстановить пароль
            </Link>
            <p className="reset-password-footer">
              <Link to="/login">Вернуться к входу</Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="reset-password">
        <div className="container">
          <div className="reset-password-form reset-password-form--success">
            <div className="reset-success-icon"><CheckCircle size={32} strokeWidth={2} /></div>
            <h1>Пароль изменён</h1>
            <p>Вы успешно установили новый пароль. Перенаправление на страницу входа...</p>
            <Link to="/login" className="btn-reset-primary">
              Войти
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="reset-password">
      <div className="container">
        <div className="reset-password-form">
          <h1>Новый пароль</h1>
          <p className="reset-password-hint">
            Введите новый пароль для вашего аккаунта. Минимум 6 символов.
          </p>
          {error && <div className="reset-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <input
              type="password"
              placeholder="Новый пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
            />
            <input
              type="password"
              placeholder="Повторите пароль"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
            />
            <button type="submit" className="btn-reset-primary" disabled={loading}>
              {loading ? 'Сохранение…' : 'Сохранить пароль'}
            </button>
          </form>
          <p className="reset-password-footer">
            <Link to="/login">Вернуться к входу</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

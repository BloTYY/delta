import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const normalizedEmail = email.trim().toLowerCase();
  const errors = {
    email: !normalizedEmail
      ? 'Введите email'
      : !EMAIL_RE.test(normalizedEmail)
        ? 'Введите корректный email'
        : '',
    password: !password
      ? 'Введите пароль'
      : password.length < 6
        ? 'Пароль должен содержать минимум 6 символов'
        : password.length > 128
          ? 'Пароль не должен превышать 128 символов'
          : '',
  };
  const isFormValid = !errors.email && !errors.password;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setSubmitError('');
    if (!isFormValid) return;
    setIsSubmitting(true);
    try {
      const result = await login(normalizedEmail, password);
      if (result.success) {
        navigate('/');
      } else {
        setSubmitError(result.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login">
      <div className="container">
        <div className="login-form">
          <h1>Добро пожаловать</h1>
          <p className="login-subtitle">Войдите в аккаунт, чтобы видеть заказы и профиль.</p>
          {submitError && <div className="error">{submitError}</div>}
          <form onSubmit={handleSubmit}>
            <label>
              <span>Email</span>
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                autoComplete="email"
                maxLength={254}
                required
              />
              {touched.email && errors.email && <small className="field-error">{errors.email}</small>}
            </label>
            <label>
              <span>Пароль</span>
              <input
                type="password"
                placeholder="Введите пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                autoComplete="current-password"
                required
                minLength={6}
                maxLength={128}
              />
              {touched.password && errors.password && <small className="field-error">{errors.password}</small>}
            </label>
            <p className="login-forgot">
              <Link to="/forgot-password">Забыли пароль?</Link>
            </p>
            <button type="submit" disabled={!isFormValid || isSubmitting}>
              {isSubmitting ? 'Входим…' : 'Войти'}
            </button>
          </form>
          <p>
            Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
          </p>
        </div>
      </div>
    </div>
  );
}


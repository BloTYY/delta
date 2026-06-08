import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import './Login.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const { addToast } = useToast();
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
    if (!isFormValid) {
      addToast('Проверьте правильность заполнения полей', 'warning');
      return;
    }
    if (!isFormValid) return;
    setIsSubmitting(true);
    try {
      const result = await login(normalizedEmail, password);
      if (result.success) {
        addToast('Добро пожаловать!', 'success');
        navigate('/');
      } else {
        setSubmitError(result.error);
        addToast(result.error, 'error');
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
          <form onSubmit={handleSubmit}>
            <div className="field">
              <input
                id="login-email"
                type="email"
                placeholder=" "
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                autoComplete="email"
                maxLength={254}
                required
              />
              <label htmlFor="login-email">Email</label>
              {touched.email && errors.email && <div className="field__error">{errors.email}</div>}
            </div>
            <div className="field">
              <input
                id="login-password"
                type="password"
                placeholder=" "
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                autoComplete="current-password"
                required
                minLength={6}
                maxLength={128}
              />
              <label htmlFor="login-password">Пароль</label>
              {touched.password && errors.password && <div className="field__error">{errors.password}</div>}
            </div>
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


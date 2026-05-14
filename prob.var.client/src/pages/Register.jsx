import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Register.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_RE = /^[A-Za-zА-Яа-яЁё\s-]+$/;

export default function Register() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
  });
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const trimmedEmail = formData.email.trim().toLowerCase();
  const trimmedFirstName = formData.firstName.trim();
  const trimmedLastName = formData.lastName.trim();
  const password = formData.password;
  const confirmPassword = formData.confirmPassword;

  const errors = {
    firstName: !trimmedFirstName
      ? 'Введите имя'
      : trimmedFirstName.length < 2
        ? 'Имя должно содержать минимум 2 символа'
        : !NAME_RE.test(trimmedFirstName)
          ? 'Имя может содержать только буквы, пробел и дефис'
          : '',
    lastName: !trimmedLastName
      ? 'Введите фамилию'
      : trimmedLastName.length < 2
        ? 'Фамилия должна содержать минимум 2 символа'
        : !NAME_RE.test(trimmedLastName)
          ? 'Фамилия может содержать только буквы, пробел и дефис'
          : '',
    email: !trimmedEmail ? 'Введите email' : !EMAIL_RE.test(trimmedEmail) ? 'Введите корректный email' : '',
    password: !password
      ? 'Введите пароль'
      : password.length < 8
        ? 'Пароль должен содержать минимум 8 символов'
        : password.length > 128
          ? 'Пароль не должен превышать 128 символов'
          : !/[A-ZА-ЯЁ]/.test(password)
            ? 'Добавьте хотя бы одну заглавную букву'
            : !/[a-zа-яё]/.test(password)
              ? 'Добавьте хотя бы одну строчную букву'
              : !/\d/.test(password)
                ? 'Добавьте хотя бы одну цифру'
                : '',
    confirmPassword: !confirmPassword
      ? 'Повторите пароль'
      : confirmPassword !== password
        ? 'Пароли не совпадают'
        : '',
  };

  const isFormValid = Object.values(errors).every((value) => !value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      password: true,
      confirmPassword: true,
    });
    setSubmitError('');
    if (!isFormValid) return;
    setIsSubmitting(true);
    try {
      const result = await register(trimmedEmail, password, trimmedFirstName, trimmedLastName);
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
    <div className="register">
      <div className="container">
        <div className="register-form">
          <h1>Создание аккаунта</h1>
          <p className="register-subtitle">Укажите данные, чтобы оформлять и отслеживать заказы.</p>
          {submitError && <div className="error">{submitError}</div>}
          <form onSubmit={handleSubmit}>
            <label>
              <span>Имя</span>
              <input
                type="text"
                placeholder="Иван"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value.slice(0, 50) })}
                onBlur={() => setTouched((prev) => ({ ...prev, firstName: true }))}
                autoComplete="given-name"
                maxLength={50}
                required
              />
              {touched.firstName && errors.firstName && <small className="field-error">{errors.firstName}</small>}
            </label>
            <label>
              <span>Фамилия</span>
              <input
                type="text"
                placeholder="Иванов"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value.slice(0, 50) })}
                onBlur={() => setTouched((prev) => ({ ...prev, lastName: true }))}
                autoComplete="family-name"
                maxLength={50}
                required
              />
              {touched.lastName && errors.lastName && <small className="field-error">{errors.lastName}</small>}
            </label>
            <label>
              <span>Email</span>
              <input
                type="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                placeholder="Минимум 8 символов"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
              />
              {touched.password && errors.password && <small className="field-error">{errors.password}</small>}
            </label>
            <label>
              <span>Повторите пароль</span>
              <input
                type="password"
                placeholder="Введите пароль еще раз"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
              />
              {touched.confirmPassword && errors.confirmPassword && (
                <small className="field-error">{errors.confirmPassword}</small>
              )}
            </label>
            <div className="register-password-hint">
              Пароль: минимум 8 символов, заглавная и строчная буква, минимум одна цифра.
            </div>
            <button type="submit" disabled={!isFormValid || isSubmitting}>
              {isSubmitting ? 'Создаем аккаунт…' : 'Зарегистрироваться'}
            </button>
          </form>
          <p>
            Уже есть аккаунт? <Link to="/login">Войти</Link>
          </p>
        </div>
      </div>
    </div>
  );
}


import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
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
  const { addToast } = useToast();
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
    if (!isFormValid) {
      addToast('Проверьте правильность заполнения полей', 'warning');
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await register(trimmedEmail, password, trimmedFirstName, trimmedLastName);
      if (result.success) {
        addToast('Аккаунт создан! Добро пожаловать.', 'success');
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
    <div className="register">
      <div className="container">
        <div className="register-form">
          <h1>Создание аккаунта</h1>
          <p className="register-subtitle">Укажите данные, чтобы оформлять и отслеживать заказы.</p>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <input
                id="reg-firstName"
                type="text"
                placeholder=" "
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value.slice(0, 50) })}
                onBlur={() => setTouched((prev) => ({ ...prev, firstName: true }))}
                autoComplete="given-name"
                maxLength={50}
                required
              />
              <label htmlFor="reg-firstName">Имя</label>
              {touched.firstName && errors.firstName && <div className="field__error">{errors.firstName}</div>}
            </div>
            <div className="field">
              <input
                id="reg-lastName"
                type="text"
                placeholder=" "
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value.slice(0, 50) })}
                onBlur={() => setTouched((prev) => ({ ...prev, lastName: true }))}
                autoComplete="family-name"
                maxLength={50}
                required
              />
              <label htmlFor="reg-lastName">Фамилия</label>
              {touched.lastName && errors.lastName && <div className="field__error">{errors.lastName}</div>}
            </div>
            <div className="field">
              <input
                id="reg-email"
                type="email"
                placeholder=" "
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                autoComplete="email"
                maxLength={254}
                required
              />
              <label htmlFor="reg-email">Email</label>
              {touched.email && errors.email && <div className="field__error">{errors.email}</div>}
            </div>
            <div className="field">
              <input
                id="reg-password"
                type="password"
                placeholder=" "
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
              />
              <label htmlFor="reg-password">Пароль</label>
              {touched.password && errors.password && <div className="field__error">{errors.password}</div>}
            </div>
            <div className="field">
              <input
                id="reg-confirm"
                type="password"
                placeholder=" "
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
              />
              <label htmlFor="reg-confirm">Повторите пароль</label>
              {touched.confirmPassword && errors.confirmPassword && (
                <div className="field__error">{errors.confirmPassword}</div>
              )}
            </div>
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


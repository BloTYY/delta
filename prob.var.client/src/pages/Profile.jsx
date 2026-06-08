import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Gamepad2, Camera, Save, X, Pencil, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Spinner } from '../components/ui';
import './Profile.css';

const profileLinks = [
  { to: '/orders', icon: Package, title: 'Мои заказы', desc: 'История ваших заказов' },
  { to: '/gamification', icon: Gamepad2, title: 'Рыбный квест', desc: 'Ваш прогресс и достижения' },
  { to: '/gallery', icon: Camera, title: 'Галерея вкуса', desc: 'Ваши фото и лайки' },
];

export default function Profile() {
  const { user, loading: authLoading, updateProfile, changePassword } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const startEditing = () => {
    setFirstName(user?.firstName ?? '');
    setLastName(user?.lastName ?? '');
    setMessage({ type: '', text: '' });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setMessage({ type: '', text: '' });
  };

  const cancelPasswordForm = () => {
    setShowPasswordForm(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setMessage({ type: '', text: '' });
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    if (!currentPassword.trim()) {
      setMessage({ type: 'error', text: 'Введите текущий пароль' });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Новый пароль должен быть не менее 6 символов' });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setMessage({ type: 'error', text: 'Пароли не совпадают' });
      return;
    }
    setPasswordSaving(true);
    const result = await changePassword(currentPassword, newPassword);
    setPasswordSaving(false);
    if (result.success) {
      setMessage({ type: 'success', text: 'Пароль успешно изменён' });
      cancelPasswordForm();
      setTimeout(() => setMessage({ type: '', text: '' }), 4000);
    } else {
      setMessage({ type: 'error', text: result.error || 'Ошибка смены пароля' });
    }
  };

  const validateName = (value) => {
    if (!value || value.trim() === '') return 'Обязательное поле';
    if (value.length < 2) return 'Минимум 2 символа';
    if (value.length > 50) return 'Максимум 50 символов';
    if (!/^[\p{L}\s-]+$/u.test(value)) return 'Только буквы, пробелы и дефисы';
    return null;
  };

  const firstNameError = validateName(firstName);
  const lastNameError = validateName(lastName);
  const hasValidationError = !!(firstNameError || lastNameError);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    if (hasValidationError) {
      setMessage({ type: 'error', text: firstNameError || lastNameError || 'Проверьте введённые данные' });
      return;
    }
    setSaving(true);
    const result = await updateProfile({ firstName: firstName.trim(), lastName: lastName.trim() });
    setSaving(false);
    if (result.success) {
      setMessage({ type: 'success', text: 'Данные сохранены' });
      setIsEditing(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 4000);
    } else {
      setMessage({ type: 'error', text: result.error || 'Ошибка сохранения' });
    }
  };

  if (authLoading) {
    return (
      <div className="profile">
        <div className="container">
          <h1 className="page-header">Личный кабинет</h1>
          <div className="info-card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <Spinner text="Проверка авторизации..." />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile">
        <div className="container">
          <div className="info-card" style={{ textAlign: 'center' }}>
            <h2>Пожалуйста, войдите в систему</h2>
            <p>Для доступа к личному кабинету необходимо авторизоваться.</p>
            <Link to="/login" className="btn-primary">Войти</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile">
      <div className="container">
        <h1 className="page-header">Личный кабинет</h1>
        <div className="profile-content">
          <div className="profile-info info-card">
            <div className="profile-header">
              <div className="profile-avatar">
                {(() => {
                  const name = (isEditing ? (firstName || lastName) : (user.firstName || user.lastName)) || user?.email || '?';
                  return name[0]?.toUpperCase?.() || '?';
                })()}
              </div>
              <div className="profile-header-text">
                {isEditing ? (
                  <form className="profile-edit-form" onSubmit={handleSave}>
                    {message.text && (
                      <p className={`profile-message profile-message--${message.type}`}>{message.text}</p>
                    )}
                    <label>
                      <span className="profile-edit-label">Имя</span>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Имя"
                        className={`profile-edit-input ${firstNameError ? 'profile-edit-input--error' : ''}`}
                        autoFocus
                      />
                      {firstNameError && <span className="profile-field-error">{firstNameError}</span>}
                    </label>
                    <label>
                      <span className="profile-edit-label">Фамилия</span>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Фамилия"
                        className={`profile-edit-input ${lastNameError ? 'profile-edit-input--error' : ''}`}
                      />
                      {lastNameError && <span className="profile-field-error">{lastNameError}</span>}
                    </label>
                    <div className="profile-edit-actions">
                      <button type="submit" className="btn-primary" disabled={saving || hasValidationError}>
                        <Save size={16} />
                        {saving ? 'Сохранение…' : 'Сохранить'}
                      </button>
                      <button type="button" onClick={cancelEditing} className="btn-profile-cancel">
                        <X size={16} />
                        Отмена
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    {message.text && (
                      <p className={`profile-message profile-message--${message.type}`}>{message.text}</p>
                    )}
                    <h2>{user.firstName || user.lastName ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'Пользователь'}</h2>
                    <p className="profile-email">{user.email}</p>
                    <button type="button" onClick={startEditing} className="btn-profile-edit">
                      <Pencil size={14} />
                      Редактировать данные
                    </button>
                  </>
                )}
              </div>
            </div>
            {!isEditing && !showPasswordForm && (
              <div className="profile-details">
                <div className="detail-item">
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{user.email}</span>
                </div>
                {user.firstName != null && user.firstName !== '' && (
                  <div className="detail-item">
                    <span className="detail-label">Имя:</span>
                    <span className="detail-value">{user.firstName}</span>
                  </div>
                )}
                {user.lastName != null && user.lastName !== '' && (
                  <div className="detail-item">
                    <span className="detail-label">Фамилия:</span>
                    <span className="detail-value">{user.lastName}</span>
                  </div>
                )}
              </div>
            )}
            {!isEditing && showPasswordForm && (
              <form className="profile-password-form" onSubmit={handleChangePassword}>
                {message.text && (
                  <p className={`profile-message profile-message--${message.type}`}>{message.text}</p>
                )}
                <label>
                  <span className="profile-edit-label">Текущий пароль</span>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Введите текущий пароль"
                    className="profile-edit-input"
                    required
                  />
                </label>
                <label>
                  <span className="profile-edit-label">Новый пароль</span>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Минимум 6 символов"
                    className="profile-edit-input"
                    required
                    minLength={6}
                  />
                </label>
                <label>
                  <span className="profile-edit-label">Повторите новый пароль</span>
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Повторите пароль"
                    className="profile-edit-input"
                    required
                    minLength={6}
                  />
                </label>
                <div className="profile-edit-actions">
                  <button type="submit" className="btn-primary" disabled={passwordSaving}>
                    <Lock size={16} />
                    {passwordSaving ? 'Сохранение…' : 'Сохранить пароль'}
                  </button>
                  <button type="button" onClick={cancelPasswordForm} className="btn-profile-cancel">
                    <X size={16} />
                    Отмена
                  </button>
                </div>
              </form>
            )}
            {!isEditing && !showPasswordForm && (
              <button
                type="button"
                onClick={() => setShowPasswordForm(true)}
                className="btn-profile-edit btn-profile-change-password"
              >
                <Lock size={14} />
                Изменить пароль
              </button>
            )}
          </div>
          <div className="profile-links">
            {profileLinks.map((link) => (
              <Link key={link.to} to={link.to} className="profile-link">
                <div className="link-icon">
                  <link.icon size={28} strokeWidth={1.5} />
                </div>
                <div>
                  <h3>{link.title}</h3>
                  <p>{link.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

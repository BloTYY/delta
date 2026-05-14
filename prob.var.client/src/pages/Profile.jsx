import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import './Profile.css';

export default function Profile() {
  const { user, updateProfile, changePassword } = useAuth();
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

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });
    const result = await updateProfile({ firstName: firstName.trim() || null, lastName: lastName.trim() || null });
    setSaving(false);
    if (result.success) {
      setMessage({ type: 'success', text: 'Данные сохранены' });
      setIsEditing(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 4000);
    } else {
      setMessage({ type: 'error', text: result.error || 'Ошибка сохранения' });
    }
  };

  if (!user) {
    return (
      <div className="profile">
        <div className="container">
          <div className="info-card">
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
        <h1>Личный кабинет</h1>
        <div className="profile-content">
          <div className="profile-info info-card">
            <div className="profile-header">
              <div className="profile-avatar">
                {((isEditing ? (firstName || lastName) : (user.firstName || user.lastName)) || user.email)[0].toUpperCase()}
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
                        className="profile-edit-input"
                        autoFocus
                      />
                    </label>
                    <label>
                      <span className="profile-edit-label">Фамилия</span>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Фамилия"
                        className="profile-edit-input"
                      />
                    </label>
                    <div className="profile-edit-actions">
                      <button type="submit" className="btn-primary" disabled={saving}>
                        {saving ? 'Сохранение…' : 'Сохранить'}
                      </button>
                      <button type="button" onClick={cancelEditing} className="btn-profile-cancel">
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
                {(user.firstName != null && user.firstName !== '') && (
                  <div className="detail-item">
                    <span className="detail-label">Имя:</span>
                    <span className="detail-value">{user.firstName}</span>
                  </div>
                )}
                {(user.lastName != null && user.lastName !== '') && (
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
                    {passwordSaving ? 'Сохранение…' : 'Сохранить пароль'}
                  </button>
                  <button type="button" onClick={cancelPasswordForm} className="btn-profile-cancel">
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
                Изменить пароль
              </button>
            )}
          </div>
          <div className="profile-links">
            <Link to="/orders" className="profile-link">
              <div className="link-icon">📦</div>
              <div>
                <h3>Мои заказы</h3>
                <p>История ваших заказов</p>
              </div>
            </Link>
            <Link to="/gamification" className="profile-link">
              <div className="link-icon">🎮</div>
              <div>
                <h3>Рыбный квест</h3>
                <p>Ваш прогресс и достижения</p>
              </div>
            </Link>
            <Link to="/gallery" className="profile-link">
              <div className="link-icon">📸</div>
              <div>
                <h3>Галерея вкуса</h3>
                <p>Ваши фото и лайки</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

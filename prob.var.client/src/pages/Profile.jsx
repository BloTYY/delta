import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import './Profile.css';

export default function Profile() {
  const { user } = useAuth();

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
                {user.firstName ? user.firstName[0] : user.email[0].toUpperCase()}
              </div>
              <div>
                <h2>{user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : 'Пользователь'}</h2>
                <p className="profile-email">{user.email}</p>
              </div>
            </div>
            <div className="profile-details">
              <div className="detail-item">
                <span className="detail-label">Email:</span>
                <span className="detail-value">{user.email}</span>
              </div>
              {user.firstName && (
                <div className="detail-item">
                  <span className="detail-label">Имя:</span>
                  <span className="detail-value">{user.firstName}</span>
                </div>
              )}
              {user.lastName && (
                <div className="detail-item">
                  <span className="detail-label">Фамилия:</span>
                  <span className="detail-value">{user.lastName}</span>
                </div>
              )}
            </div>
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


import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import './Gamification.css';

export default function Gamification() {
  const { data: progress } = useQuery({
    queryKey: ['user-progress'],
    queryFn: async () => {
      const response = await api.get('/gamification/progress');
      return response.data;
    }
  });

  const { data: achievements } = useQuery({
    queryKey: ['user-achievements'],
    queryFn: async () => {
      const response = await api.get('/gamification/achievements');
      return response.data;
    }
  });

  const { data: rewards } = useQuery({
    queryKey: ['rewards'],
    queryFn: async () => {
      const response = await api.get('/gamification/rewards');
      return response.data;
    }
  });

  if (!progress) return <div className="loading">Загрузка...</div>;

  const progressPercent = Math.min(progress.progressPercent || 0, 100);

  return (
    <div className="gamification">
      <div className="container">
        <h1>Рыбный квест</h1>
        
        <div className="progress-section">
          <h2>Ваш прогресс</h2>
          <div className="level-info">
            <p>Уровень: <strong>{progress.currentLevel}</strong></p>
            <p>Баллы: <strong>{progress.totalPoints}</strong></p>
          </div>
          <div className="progress-bar-container">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p>До следующего уровня: {progress.pointsToNextLevel - progress.totalPoints} баллов</p>
          </div>
          <div className="stats">
            <div className="stat-item">
              <span className="stat-label">Заказов:</span>
              <span className="stat-value">{progress.ordersCount}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Потрачено:</span>
              <span className="stat-value">{progress.totalSpent} ₽</span>
            </div>
          </div>
        </div>

        <div className="achievements-section">
          <h2>Достижения</h2>
          {achievements && achievements.length > 0 ? (
            <div className="achievements-grid">
              {achievements.map(achievement => (
                <div key={achievement.id} className="achievement-card">
                  {achievement.badgeImageUrl && (
                    <img src={achievement.badgeImageUrl} alt={achievement.name} />
                  )}
                  <h3>{achievement.name}</h3>
                  <p>{achievement.description}</p>
                  <span className="unlocked-date">
                    Получено: {new Date(achievement.unlockedAt).toLocaleDateString('ru-RU')}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p>У вас пока нет достижений</p>
          )}
        </div>

        <div className="rewards-section">
          <h2>Награды</h2>
          {rewards && rewards.length > 0 ? (
            <div className="rewards-grid">
              {rewards.map(reward => (
                <div
                  key={reward.id}
                  className={`reward-card ${reward.canAfford ? 'available' : 'locked'}`}
                >
                  <h3>{reward.name}</h3>
                  <p>{reward.description}</p>
                  <div className="reward-info">
                    <span>Стоимость: {reward.pointsRequired} баллов</span>
                    {reward.discountPercent && (
                      <span>Скидка: {reward.discountPercent}%</span>
                    )}
                  </div>
                  {!reward.canAfford && (
                    <div className="locked-overlay">Недостаточно баллов</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p>Нет доступных наград</p>
          )}
        </div>
      </div>
    </div>
  );
}


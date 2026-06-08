import { useQuery } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getUserProgress, getUserAchievements, getRewards } from '../services/firebase';
import { Spinner, EmptyState } from '../components/ui';
import './Gamification.css';

export default function Gamification() {
  const { user, loading: authLoading } = useAuth();
  const { data: progress, isLoading: progressLoading } = useQuery({
    queryKey: ['user-progress', user?.uid],
    queryFn: () => getUserProgress(user?.uid),
    enabled: !!user?.uid,
  });
  const { data: achievements = [] } = useQuery({
    queryKey: ['user-achievements', user?.uid],
    queryFn: () => getUserAchievements(user?.uid),
    enabled: !!user?.uid,
  });
  const { data: rewards = [] } = useQuery({
    queryKey: ['rewards'],
    queryFn: getRewards,
  });

  const progressPercent = progress ? Math.min(progress.progressPercent || 0, 100) : 0;
  const pointsToNext = progress?.pointsToNextLevel ?? 100;
  const totalPoints = progress?.totalPoints ?? 0;

  if (authLoading) {
    return (
      <div className="gamification">
        <div className="container">
          <h1 className="page-header">Рыбный квест</h1>
          <Spinner text="Проверка авторизации..." />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="gamification">
        <div className="container">
          <h1 className="page-header">Рыбный квест</h1>
          <EmptyState
            icon="alert"
            title="Войдите в аккаунт"
            description="Войдите в аккаунт, чтобы видеть прогресс и достижения."
          />
        </div>
      </div>
    );
  }

  if (progressLoading) {
    return (
      <div className="gamification">
        <div className="container">
          <h1 className="page-header">Рыбный квест</h1>
          <Spinner text="Загрузка прогресса..." />
        </div>
      </div>
    );
  }

  return (
    <div className="gamification">
      <div className="container">
        <h1 className="page-header">Рыбный квест</h1>

        <div className="progress-section">
          <h2>Ваш прогресс</h2>
          <div className="level-info">
            <p>Уровень: <strong>{progress.currentLevel}</strong></p>
            <p>Баллы: <strong>{totalPoints}</strong></p>
          </div>
          <div className="progress-bar-container">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p>До следующего уровня: {Math.max(0, pointsToNext - totalPoints)} баллов</p>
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
              {achievements.map((achievement) => (
                <div key={achievement.id} className="achievement-card">
                  {achievement.badgeImageUrl && (
                    <img decoding="async" src={achievement.badgeImageUrl} alt={achievement.name} loading="lazy" />
                  )}
                  <h3>{achievement.name}</h3>
                  <p>{achievement.description}</p>
                  <span className="unlocked-date">
                    Получено: {achievement.unlockedAt ? new Date(achievement.unlockedAt).toLocaleDateString('ru-RU') : '—'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon="search" title="У вас пока нет достижений" description="Выполняйте заказы и участвуйте в активностях, чтобы получать достижения." />
          )}
        </div>

        <div className="rewards-section">
          <h2>Награды</h2>
          {rewards && rewards.length > 0 ? (
            <div className="rewards-grid">
              {rewards.map((reward) => (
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
                  {(progress?.totalPoints ?? 0) < (reward.pointsRequired ?? 0) && (
                    <div className="reward-locked-badge">
                      <Lock size={14} />
                      Недостаточно баллов
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon="search" title="Нет доступных наград" description="Проверьте позже — награды обновляются регулярно." />
          )}
        </div>
      </div>
    </div>
  );
}

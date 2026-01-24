import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import './UgcGallery.css';

export default function UgcGallery() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const { data: posts, isLoading } = useQuery({
    queryKey: ['ugc-posts', page],
    queryFn: async () => {
      const response = await api.get(`/ugc/posts?page=${page}&pageSize=20`);
      return response.data;
    }
  });

  const { data: contests } = useQuery({
    queryKey: ['contests'],
    queryFn: async () => {
      const response = await api.get('/ugc/contests');
      return response.data;
    }
  });

  const toggleLike = async (postId) => {
    if (!user) {
      alert('Необходимо войти в систему');
      return;
    }
    try {
      await api.post(`/ugc/posts/${postId}/like`);
      // Обновить данные
    } catch (error) {
      console.error('Ошибка при лайке:', error);
    }
  };

  if (isLoading) return <div className="loading">Загрузка...</div>;

  return (
    <div className="ugc-gallery">
      <div className="container">
        <h1>Галерея вкуса</h1>
        <p className="subtitle">Делитесь фотографиями ваших блюд из наших продуктов</p>
        
        <div className="gallery-stats">
          <div className="stat-card">
            <div className="stat-icon">📸</div>
            <div className="stat-value">{posts?.length || 0}</div>
            <div className="stat-label">Фото</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">❤️</div>
            <div className="stat-value">{posts?.reduce((sum, p) => sum + (p.likesCount || 0), 0) || 0}</div>
            <div className="stat-label">Лайков</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💬</div>
            <div className="stat-value">{posts?.reduce((sum, p) => sum + (p.commentsCount || 0), 0) || 0}</div>
            <div className="stat-label">Комментариев</div>
          </div>
        </div>

        {contests && contests.length > 0 && (
          <div className="contests-section">
            <h2>Активные конкурсы</h2>
            <div className="contests-grid">
              {contests.map(contest => (
                <div key={contest.id} className="contest-card">
                  <div className="contest-header">
                    <div className="contest-icon">🏆</div>
                    <h3>{contest.title}</h3>
                  </div>
                  {contest.description && (
                    <p className="contest-description">{contest.description}</p>
                  )}
                  <div className="contest-info">
                    <div className="contest-stat">
                      <span className="contest-label">Участников:</span>
                      <span className="contest-value">{contest.entriesCount || 0}</span>
                    </div>
                    <div className="contest-dates">
                      <p>До: {new Date(contest.endDate).toLocaleDateString('ru-RU')}</p>
                    </div>
                  </div>
                  {contest.prizeDescription && (
                    <div className="contest-prize">
                      <strong>Приз:</strong> {contest.prizeDescription}
                    </div>
                  )}
                  <button className="contest-btn">Участвовать</button>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {posts && posts.length > 0 ? (
          <>
            <div className="gallery-grid">
              {posts.map(post => (
                <div key={post.id} className="gallery-item">
                  <div className="gallery-image-wrapper">
                    <img src={post.imageUrl} alt={post.caption || 'Фото блюда'} />
                    {post.product && (
                      <div className="product-tag">
                        🐟 {post.product.name}
                      </div>
                    )}
                  </div>
                  <div className="gallery-content">
                    {post.caption && (
                      <p className="caption">{post.caption}</p>
                    )}
                    <div className="gallery-meta">
                      <button
                        onClick={() => toggleLike(post.id)}
                        className={`like-btn ${user ? 'active' : ''}`}
                      >
                        ❤️ {post.likesCount}
                      </button>
                      <span className="comments-count">💬 {post.commentsCount}</span>
                    </div>
                    {post.user && (
                      <div className="author-info">
                        <div className="author-avatar">
                          {post.user.firstName ? post.user.firstName[0] : 'U'}
                        </div>
                        <div>
                          <p className="author-name">
                            {post.user.firstName} {post.user.lastName}
                          </p>
                          <p className="post-date">
                            {new Date(post.createdAt).toLocaleDateString('ru-RU')}
                          </p>
                        </div>
                      </div>
                    )}
                    {post.tags && post.tags.length > 0 && (
                      <div className="tags">
                        {post.tags.map((tag, index) => (
                          <span key={index} className="tag">#{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {posts.length >= 20 && (
              <div className="load-more">
                <button className="btn-primary">Загрузить еще</button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📷</div>
            <h2>Пока нет публикаций</h2>
            <p>Будьте первым, кто поделится фото своего блюда!</p>
            {user && (
              <button className="btn-primary">Добавить фото</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}


import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import {
  addComment,
  getActiveContests,
  getComments,
  getUgcPosts,
  getUserLikedPost,
  toggleLike as apiToggleLike,
} from '../services/firebase';
import './UgcGallery.css';

function UgcPostCard({ post, user, onToggleLike }) {
  const queryClient = useQueryClient();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [addingComment, setAddingComment] = useState(false);

  const { data: liked } = useQuery({
    queryKey: ['ugc-liked', post.id, user?.uid],
    queryFn: () => getUserLikedPost(post.id, user.uid),
    enabled: !!user?.uid,
  });

  const { data: comments = [], isLoading: commentsLoading } = useQuery({
    queryKey: ['ugc-comments', post.id],
    queryFn: () => getComments(post.id),
    enabled: showComments,
  });

  const displayName =
    user?.firstName || user?.lastName ? `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() : user?.email || 'Пользователь';

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    if (!user) {
      alert('Необходимо войти в систему');
      return;
    }

    setAddingComment(true);
    try {
      await addComment(post.id, user.uid, displayName, text);
      setCommentText('');
      setShowComments(true);
      queryClient.invalidateQueries({ queryKey: ['ugc-posts'] });
      queryClient.invalidateQueries({ queryKey: ['ugc-comments', post.id] });
    } catch (err) {
      console.error('Ошибка при добавлении комментария:', err);
    } finally {
      setAddingComment(false);
    }
  };

  return (
    <div className="gallery-item">
      <div className="gallery-image-wrapper">
        <img src={post.imageUrl} alt={post.caption || 'Фото блюда'} />
        {post.product && <div className="product-tag">🐟 {post.product.name}</div>}
      </div>

      <div className="gallery-content">
        {post.caption && <p className="caption">{post.caption}</p>}

        <div className="gallery-meta">
          <button
            onClick={() => onToggleLike(post.id)}
            className={`like-btn ${liked ? 'active' : ''}`}
            type="button"
          >
            ❤️ {post.likesCount}
          </button>

          <button type="button" className="comments-toggle" onClick={() => setShowComments((v) => !v)}>
            💬 {post.commentsCount}
          </button>
        </div>

        {(post.userDisplayName || post.createdAt) && (
          <div className="author-info">
            <div className="author-avatar">{(post.userDisplayName || 'U').charAt(0).toUpperCase()}</div>
            <div>
              {post.userDisplayName && <p className="author-name">{post.userDisplayName}</p>}
              <p className="post-date">{post.createdAt ? new Date(post.createdAt).toLocaleDateString('ru-RU') : ''}</p>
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

        {showComments && (
          <div className="ugc-comments">
            <h3 className="ugc-comments-title">Комментарии</h3>
            {commentsLoading ? (
              <p className="ugc-comments-loading">Загрузка комментариев...</p>
            ) : comments.length === 0 ? (
              <p className="ugc-comments-empty">Пока нет комментариев.</p>
            ) : (
              <div className="ugc-comments-list">
                {comments.map((c) => (
                  <div key={c.id} className="ugc-comment">
                    <div className="ugc-comment-head">
                      <span className="ugc-comment-author">{c.userDisplayName || 'Пользователь'}</span>
                      <span className="ugc-comment-date">
                        {c.createdAt ? new Date(c.createdAt).toLocaleDateString('ru-RU') : ''}
                      </span>
                    </div>
                    <div className="ugc-comment-text">{c.text}</div>
                  </div>
                ))}
              </div>
            )}

            <form className="ugc-comment-form" onSubmit={handleSubmitComment}>
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={user ? 'Напишите комментарий...' : 'Войдите, чтобы комментировать'}
                disabled={!user}
                rows={3}
              />
              <button type="submit" className="btn-primary" disabled={!user || addingComment}>
                {addingComment ? 'Отправляем...' : 'Отправить'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default function UgcGallery() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const { data: posts, isLoading } = useQuery({
    queryKey: ['ugc-posts', page],
    queryFn: () => getUgcPosts(page, 20),
  });

  const { data: contests } = useQuery({
    queryKey: ['contests'],
    queryFn: getActiveContests,
  });

  const toggleLike = async (postId) => {
    if (!user) {
      alert('Необходимо войти в систему');
      return;
    }
    try {
      await apiToggleLike(postId, user.uid);
      queryClient.invalidateQueries({ queryKey: ['ugc-posts'] });
      queryClient.invalidateQueries({ queryKey: ['ugc-liked'] });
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
              {posts.map((post) => (
                <UgcPostCard key={post.id} post={post} user={user} onToggleLike={toggleLike} />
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


import { useState, useRef, memo, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, Heart, MessageCircle, Trophy, Fish, X, Upload, Loader2, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import {
  addComment,
  deleteComment,
  getActiveContests,
  getComments,
  getUgcPosts,
  getUserLikedPost,
  toggleLike as apiToggleLike,
  createUgcPost,
} from '../services/firebase';
import { Spinner, EmptyState } from '../components/ui';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import './UgcGallery.css';

const UgcPostCard = memo(function UgcPostCard({ post, user, onToggleLike }) {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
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
    user?.firstName || user?.lastName
      ? `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim()
      : user?.email || 'Пользователь';

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    if (!user) {
      addToast('Необходимо войти в систему', 'warning');
      return;
    }

    setAddingComment(true);
    try {
      await addComment(post.id, user.uid, displayName, text);
      setCommentText('');
      setShowComments(true);
      queryClient.invalidateQueries({ queryKey: ['ugc-posts'] });
      queryClient.invalidateQueries({ queryKey: ['ugc-comments', post.id] });
      addToast('Комментарий добавлен', 'success');
    } catch (err) {
      console.error('Ошибка при добавлении комментария:', err);
      addToast('Не удалось добавить комментарий', 'error');
    } finally {
      setAddingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!user) return;
    if (!window.confirm('Удалить комментарий?')) return;
    try {
      await deleteComment(post.id, commentId);
      queryClient.invalidateQueries({ queryKey: ['ugc-posts'] });
      queryClient.invalidateQueries({ queryKey: ['ugc-comments', post.id] });
      addToast('Комментарий удалён', 'success');
    } catch (err) {
      console.error('Ошибка при удалении комментария:', err);
      addToast('Не удалось удалить комментарий', 'error');
    }
  };

  return (
    <div className="gallery-item">
      <div className="gallery-image-wrapper">
        <img src={post.imageUrl} alt={post.caption || 'Фото блюда'} loading="lazy" decoding="async" />
        {post.product && (
          <div className="product-tag">
            <Fish size={14} />
            {post.product.name}
          </div>
        )}
      </div>

      <div className="gallery-content">
        {post.caption && <p className="caption">{post.caption}</p>}

        <div className="gallery-meta">
          <button
            onClick={() => onToggleLike(post.id)}
            className={`like-btn ${liked ? 'active' : ''}`}
            type="button"
            aria-label="Лайк"
          >
            <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
            <strong>{post.likesCount ?? 0}</strong>
          </button>

          <button type="button" className="comments-toggle" onClick={() => setShowComments((v) => !v)} aria-label="Комментарии">
            <MessageCircle size={16} />
            <strong>{post.commentsCount ?? 0}</strong>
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
              <Spinner size="sm" text="Загрузка комментариев..." />
            ) : comments.length === 0 ? (
              <p className="ugc-comments-empty">Пока нет комментариев.</p>
            ) : (
              <div className="ugc-comments-list">
                {comments.map((c) => (
                  <div key={c.id} className="ugc-comment">
                    <div className="ugc-comment-avatar">
                      {(c.userDisplayName || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div className="ugc-comment-body">
                      <div className="ugc-comment-head">
                        <span className="ugc-comment-author">{c.userDisplayName || 'Пользователь'}</span>
                        <span className="ugc-comment-date">
                          {c.createdAt ? new Date(c.createdAt).toLocaleString('ru-RU') : ''}
                        </span>
                        {user?.uid && c.userId === user.uid && (
                          <button
                            type="button"
                            className="ugc-comment-delete"
                            onClick={() => handleDeleteComment(c.id)}
                            title="Удалить комментарий"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                      <div className="ugc-comment-text">{c.text}</div>
                    </div>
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
});

function UploadModal({ user, onClose, onSuccess }) {
  const { addToast } = useToast();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [caption, setCaption] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const displayName =
    user?.firstName || user?.lastName
      ? `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim()
      : user?.email || 'Пользователь';

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  const processFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      addToast('Пожалуйста, выберите изображение', 'warning');
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      addToast('Максимальный размер файла — 5 МБ', 'warning');
      return;
    }
    setFile(f);
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target.result);
    reader.readAsDataURL(f);
  };

  const handleFileChange = (e) => {
    processFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      addToast('Выберите фото', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const tags = tagsText
        .split(/[,\s#]+/)
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
      await createUgcPost({
        userId: user.uid,
        userDisplayName: displayName,
        caption,
        file,
        tags,
      });
      addToast('Публикация отправлена на модерацию', 'success');
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Upload error:', err);
      addToast(err?.message || 'Не удалось опубликовать. Проверьте подключение и права доступа.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div className="ugc-modal-overlay" onClick={onClose}>
      <div className="ugc-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ugc-modal-header">
          <h3>Добавить публикацию</h3>
          <button type="button" className="ugc-modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form className="ugc-upload-form" onSubmit={handleSubmit}>
          <div
            className={`ugc-upload-dropzone ${isDragOver ? 'ugc-upload-dropzone--over' : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            {preview ? (
              <img src={preview} alt="Preview" className="ugc-upload-preview" />
            ) : (
              <div className="ugc-upload-placeholder">
                <Upload size={32} />
                <p>Нажмите или перетащите фото сюда</p>
                <span>PNG, JPG до 5 МБ</span>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="ugc-upload-input"
            />
          </div>

          <div className="field">
            <textarea
              id="ugc-caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder=" "
              rows={3}
              maxLength={500}
            />
            <label htmlFor="ugc-caption">Описание</label>
          </div>

          <div className="field">
            <input
              id="ugc-tags"
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder=" "
            />
            <label htmlFor="ugc-tags">Теги (через запятую)</label>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={submitting || !file}
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="spin" /> Публикация...
              </>
            ) : (
              'Опубликовать'
            )}
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}

export default function UgcGallery() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const [showUpload, setShowUpload] = useState(false);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ['ugc-posts'],
    queryFn: ({ pageParam }) => getUgcPosts(pageParam, 20),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === 20 ? allPages.length + 1 : undefined,
  });

  const posts = data?.pages.flatMap((p) => p) ?? [];

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const loadMoreRef = useIntersectionObserver(loadMore);

  const { data: contests } = useQuery({
    queryKey: ['contests'],
    queryFn: getActiveContests,
  });

  const toggleLike = async (postId) => {
    if (!user) {
      addToast('Необходимо войти в систему', 'warning');
      return;
    }
    try {
      await apiToggleLike(postId, user.uid);
      queryClient.invalidateQueries({ queryKey: ['ugc-posts'] });
      queryClient.invalidateQueries({ queryKey: ['ugc-liked'] });
    } catch (error) {
      console.error('Ошибка при лайке:', error);
      addToast('Не удалось поставить лайк', 'error');
    }
  };

  const handleUploadSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['ugc-posts'] });
  };

  if (isLoading) {
    return (
      <div className="ugc-gallery">
        <div className="container">
          <Spinner text="Загрузка галереи..." />
        </div>
      </div>
    );
  }

  return (
    <div className="ugc-gallery">
      <div className="container">
        <div className="ugc-gallery__header">
          <div>
            <h1 className="page-header">Галерея вкуса</h1>
            <p className="subtitle">Делитесь фотографиями ваших блюд из наших продуктов</p>
          </div>
          {user && (
            <button
              type="button"
              className="btn-primary ugc-upload-btn"
              onClick={() => setShowUpload(true)}
            >
              <Camera size={18} />
              Добавить фото
            </button>
          )}
        </div>

        <div className="gallery-stats">
          <div className="stat-card">
            <div className="stat-icon">
              <Camera size={22} />
            </div>
            <div className="stat-value">{posts?.length || 0}</div>
            <div className="stat-label">Фото</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <Heart size={22} />
            </div>
            <div className="stat-value">{posts?.reduce((sum, p) => sum + (p.likesCount || 0), 0) || 0}</div>
            <div className="stat-label">Лайков</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <MessageCircle size={22} />
            </div>
            <div className="stat-value">{posts?.reduce((sum, p) => sum + (p.commentsCount || 0), 0) || 0}</div>
            <div className="stat-label">Комментариев</div>
          </div>
        </div>

        {contests && contests.length > 0 && (
          <div className="contests-section">
            <h2>Активные конкурсы</h2>
            <div className="contests-grid">
              {contests.map((contest) => (
                <div key={contest.id} className="contest-card">
                  <div className="contest-header">
                    <div className="contest-icon">
                      <Trophy size={24} />
                    </div>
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
                  <button className="btn-primary contest-btn">Участвовать</button>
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
            {hasNextPage && (
              <div ref={loadMoreRef} className="load-more">
                {isFetchingNextPage ? <Spinner size="sm" text="Загрузка..." /> : <span className="load-more-hint">Прокрутите для загрузки</span>}
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon="image"
            title="Пока нет публикаций"
            description="Будьте первым, кто поделится фото своего блюда!"
            action={user && (
              <button className="btn-primary" onClick={() => setShowUpload(true)}>Добавить фото</button>
            )}
          />
        )}
      </div>

      {showUpload && user && (
        <UploadModal
          user={user}
          onClose={() => setShowUpload(false)}
          onSuccess={handleUploadSuccess}
        />
      )}
    </div>
  );
}

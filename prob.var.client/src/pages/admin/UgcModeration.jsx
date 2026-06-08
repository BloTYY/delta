import { useState, useMemo, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPortal } from 'react-dom';
import {
  getAllUgcPosts,
  moderateUgcPost,
  deleteUgcPost,
  getComments,
  deleteComment,
} from '../../services/firebase/ugc';
import { useToast } from '../../contexts/ToastContext';
import {
  CheckCircle,
  XCircle,
  Trash2,
  Eye,
  MessageCircle,
  Heart,
  Search,
  X,
  Loader2,
  Clock,
  AlertCircle,
  Filter,
  User,
  Calendar,
  Tag,
  CheckCheck,
  Ban,
} from 'lucide-react';
import './UgcModeration.css';

const TABS = [
  { key: 'all', label: 'Все' },
  { key: 'pending', label: 'На модерации' },
  { key: 'approved', label: 'Одобренные' },
  { key: 'rejected', label: 'Отклонённые' },
];

const STATUS_CONFIG = {
  pending: { label: 'На модерации', color: '#eab308', icon: Clock, bg: 'rgba(234,179,8,0.12)' },
  approved: { label: 'Одобрено', color: '#22c55e', icon: CheckCircle, bg: 'rgba(34,197,94,0.12)' },
  rejected: { label: 'Отклонено', color: '#ef4444', icon: XCircle, bg: 'rgba(239,68,68,0.12)' },
};

export default function UgcModeration() {
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [detailPost, setDetailPost] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);
  const [processingIds, setProcessingIds] = useState(new Set());
  const [sessionStats, setSessionStats] = useState({ approved: 0, rejected: 0, deleted: 0 });
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const pageSize = 24;

  const { data: rawPosts = [], isLoading } = useQuery({
    queryKey: ['ugc-moderation', activeTab, page],
    queryFn: () => getAllUgcPosts({ status: activeTab, page, pageSize }),
    placeholderData: (previousData) => previousData,

  });

  const filteredPosts = useMemo(() => {
    if (!search.trim()) return rawPosts;
    const s = search.toLowerCase();
    return rawPosts.filter(
      (p) =>
        (p.userDisplayName || '').toLowerCase().includes(s) ||
        (p.caption || '').toLowerCase().includes(s) ||
        (p.userId || '').toLowerCase().includes(s) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(s))
    );
  }, [rawPosts, search]);

  const showFeedback = useCallback((type, message) => {
    setActionFeedback({ type, message });
    setTimeout(() => setActionFeedback(null), 3500);
    addToast(message, type);
  }, [addToast]);

  const withProcessing = useCallback(async (postId, asyncFn) => {
    setProcessingIds((prev) => new Set(prev).add(postId));
    try {
      await asyncFn();
    } finally {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(postId);
        return next;
      });
    }
  }, []);

  const moderateMutation = useMutation({
    mutationFn: ({ postId, action }) => moderateUgcPost(postId, action),
    onSuccess: (_, vars) => {
      const label = vars.action === 'approve' ? 'одобрён' : 'отклонён';
      showFeedback('success', `Пост ${label}`);
      setSessionStats((s) => ({
        ...s,
        [vars.action === 'approve' ? 'approved' : 'rejected']: s[vars.action === 'approve' ? 'approved' : 'rejected'] + 1,
      }));
      queryClient.invalidateQueries({ queryKey: ['ugc-moderation'] });
      queryClient.invalidateQueries({ queryKey: ['ugc-posts'] });
      if (detailPost && detailPost.id === vars.postId) setDetailPost(null);
    },
    onError: (e) => showFeedback('error', e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUgcPost,
    onSuccess: () => {
      showFeedback('success', 'Пост удалён');
      setSessionStats((s) => ({ ...s, deleted: s.deleted + 1 }));
      queryClient.invalidateQueries({ queryKey: ['ugc-moderation'] });
      queryClient.invalidateQueries({ queryKey: ['ugc-posts'] });
      setDeleteTarget(null);
      if (detailPost) setDetailPost(null);
    },
    onError: (e) => showFeedback('error', e.message),
  });

  const stats = useMemo(() => {
    return {
      total: filteredPosts.length,
      pending: filteredPosts.filter((p) => p.moderationStatus === 'pending').length,
      approved: filteredPosts.filter((p) => p.moderationStatus === 'approved').length,
      rejected: filteredPosts.filter((p) => p.moderationStatus === 'rejected').length,
    };
  }, [filteredPosts]);

  const handleLoadMore = () => setPage((p) => p + 1);

  const handleModerate = (postId, action) => {
    withProcessing(postId, () => moderateMutation.mutateAsync({ postId, action }));
  };

  return (
    <div className="container">
      <div className="ugc-mod-header">
        <div>
          <h1 className="ugc-mod-title">Модерация галереи</h1>
          <p className="ugc-mod-subtitle">
            Управление публикациями пользователей. Одобряйте, отклоняйте и удаляйте посты.
          </p>
        </div>
        {sessionStats.approved + sessionStats.rejected + sessionStats.deleted > 0 && (
          <div className="ugc-mod-session-stats">
            <span className="ugc-mod-session-stat ugc-mod-session-stat--ok">
              <CheckCheck size={14} /> {sessionStats.approved}
            </span>
            <span className="ugc-mod-session-stat ugc-mod-session-stat--warn">
              <Ban size={14} /> {sessionStats.rejected}
            </span>
            <span className="ugc-mod-session-stat ugc-mod-session-stat--del">
              <Trash2 size={14} /> {sessionStats.deleted}
            </span>
          </div>
        )}
      </div>

      {/* Action Feedback Banner */}
      {actionFeedback && (
        <div className={`ugc-mod-feedback ugc-mod-feedback--${actionFeedback.type}`}>
          {actionFeedback.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{actionFeedback.message}</span>
          <button onClick={() => setActionFeedback(null)}><X size={14} /></button>
        </div>
      )}

      {/* Stats */}
      <div className="ugc-mod-stats">
        {[
          { key: 'total', label: 'Показано', color: 'var(--text-primary)' },
          { key: 'pending', label: 'На модерации', color: '#eab308' },
          { key: 'approved', label: 'Одобрено', color: '#22c55e' },
          { key: 'rejected', label: 'Отклонено', color: '#ef4444' },
        ].map(({ key, label, color }) => (
          <div key={key} className="ugc-mod-stat-card">
            <div className="ugc-mod-stat-value" style={{ color }}>
              {stats[key] ?? 0}
            </div>
            <div className="ugc-mod-stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="ugc-mod-filters">
        <div className="ugc-mod-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`ugc-mod-tab ${activeTab === t.key ? 'ugc-mod-tab--active' : ''}`}
              onClick={() => {
                setActiveTab(t.key);
                setPage(1);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="ugc-mod-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Поиск по автору, описанию или тегу..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="ugc-mod-search-clear" onClick={() => setSearch('')}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      {isLoading && page === 1 ? (
        <div className="ugc-mod-loading">
          <Loader2 className="spin" size={32} />
          <p>Загрузка постов...</p>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="ugc-mod-empty">
          <Filter size={48} opacity={0.3} />
          <p>Посты не найдены</p>
        </div>
      ) : (
        <>
          <div className="ugc-mod-grid">
            {filteredPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                isProcessing={processingIds.has(post.id)}
                onOpen={() => setDetailPost(post)}
                onApprove={() => handleModerate(post.id, 'approve')}
                onReject={() => handleModerate(post.id, 'reject')}
                onDelete={() => setDeleteTarget(post)}
              />
            ))}
          </div>
          <button
            className="ugc-mod-load-more"
            onClick={handleLoadMore}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="spin" size={18} /> : 'Загрузить ещё'}
          </button>
        </>
      )}

      {/* Detail Modal */}
      {detailPost && (
        <DetailModal
          post={detailPost}
          onClose={() => setDetailPost(null)}
          onApprove={() => handleModerate(detailPost.id, 'approve')}
          onReject={() => handleModerate(detailPost.id, 'reject')}
          onDelete={() => setDeleteTarget(detailPost)}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <ConfirmModal
          title="Удалить пост?"
          message="Пост и все его комментарии/лайки будут безвозвратно удалены."
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
          isLoading={deleteMutation.isPending}
        />
      )}
    </div>
  );
}

function PostCard({ post, isProcessing, onOpen, onApprove, onReject, onDelete }) {
  const status = STATUS_CONFIG[post.moderationStatus] || STATUS_CONFIG.pending;
  const StatusIcon = status.icon;

  return (
    <div className={`ugc-mod-card ${isProcessing ? 'ugc-mod-card--processing' : ''}`}>
      <div className="ugc-mod-card-image-wrap" onClick={onOpen}>
        <img src={post.imageUrl} alt="" loading="lazy" decoding="async" />
        <div className="ugc-mod-card-overlay">
          <Eye size={20} />
          <span>Просмотр</span>
        </div>
        {isProcessing && (
          <div className="ugc-mod-card-processing">
            <Loader2 className="spin" size={28} />
            <span>Обработка...</span>
          </div>
        )}
      </div>
      <div className="ugc-mod-card-body">
        <div className="ugc-mod-card-meta">
          <span className="ugc-mod-card-author">
            <User size={14} />
            {post.userDisplayName || 'Аноним'}
          </span>
          <span className="ugc-mod-card-date">
            <Calendar size={14} />
            {new Date(post.createdAt).toLocaleDateString('ru-RU')}
          </span>
        </div>
        <p className="ugc-mod-card-caption">{post.caption || 'Без описания'}</p>
        {post.tags?.length > 0 && (
          <div className="ugc-mod-card-tags">
            {post.tags.slice(0, 3).map((t) => (
              <span key={t} className="ugc-mod-card-tag">#{t}</span>
            ))}
            {post.tags.length > 3 && (
              <span className="ugc-mod-card-tag">+{post.tags.length - 3}</span>
            )}
          </div>
        )}
        <div className="ugc-mod-card-stats">
          <span>
            <Heart size={14} /> {post.likesCount ?? 0}
          </span>
          <span>
            <MessageCircle size={14} /> {post.commentsCount ?? 0}
          </span>
        </div>
        <div className="ugc-mod-card-status" style={{ color: status.color }}>
          <StatusIcon size={14} />
          {status.label}
        </div>

      </div>
    </div>
  );
}

function DetailModal({ post, onClose, onApprove, onReject, onDelete }) {
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    setLoadingComments(true);
    getComments(post.id)
      .then(setComments)
      .catch(() => addToast('Не удалось загрузить комментарии', 'error'))
      .finally(() => setLoadingComments(false));
    return () => { document.body.style.overflow = ''; };
  }, [post.id, addToast]);

  const status = STATUS_CONFIG[post.moderationStatus] || STATUS_CONFIG.pending;

  const handleDeleteComment = useCallback(
    async (commentId) => {
      try {
        await deleteComment(post.id, commentId);
        setComments((prev) => prev.filter((c) => c.id !== commentId));
        queryClient.invalidateQueries({ queryKey: ['ugc-moderation'] });
        addToast('Комментарий удалён', 'success');
      } catch (e) {
        addToast(e.message, 'error');
      }
    },
    [post.id, queryClient, addToast]
  );

  const formatDate = (iso) => {
    try { return new Date(iso).toLocaleString('ru-RU'); } catch { return iso; }
  };

  return createPortal(
    <div className="ugc-mod-modal-overlay" onClick={onClose}>
      <div className="ugc-mod-modal" onClick={(e) => e.stopPropagation()}>
        <button className="ugc-mod-modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="ugc-mod-modal-layout">
          <div className="ugc-mod-modal-image">
            <img src={post.imageUrl} alt="" />
          </div>

          <div className="ugc-mod-modal-info">
            <div className="ugc-mod-modal-header">
              <div className="ugc-mod-modal-status" style={{ color: status.color, background: status.bg }}>
                <status.icon size={16} />
                {status.label}
              </div>
              <h3>{post.userDisplayName || 'Аноним'}</h3>
              <p className="ugc-mod-modal-date">{formatDate(post.createdAt)}</p>
              {post.userId && <p className="ugc-mod-modal-uid">UID: {post.userId}</p>}
            </div>

            <div className="ugc-mod-modal-caption">
              <p>{post.caption || 'Без описания'}</p>
              {post.tags?.length > 0 && (
                <div className="ugc-mod-modal-tags">
                  {post.tags.map((t) => (
                    <span key={t} className="ugc-mod-tag">
                      <Tag size={12} />
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="ugc-mod-modal-stats-row">
              <span>
                <Heart size={16} /> {post.likesCount ?? 0} лайков
              </span>
              <span>
                <MessageCircle size={16} /> {post.commentsCount ?? 0} комментариев
              </span>
            </div>

            <div className="ugc-mod-modal-comments">
              <h4>Комментарии</h4>
              {loadingComments ? (
                <div className="ugc-mod-modal-loading-inline">
                  <Loader2 className="spin" size={20} />
                </div>
              ) : comments.length === 0 ? (
                <p className="ugc-mod-modal-empty">Нет комментариев</p>
              ) : (
                <div className="ugc-mod-comment-list">
                  {comments.map((c) => (
                    <div key={c.id} className="ugc-mod-comment">
                      <div className="ugc-mod-comment-header">
                        <strong>{c.userDisplayName || 'Аноним'}</strong>
                        <span>{formatDate(c.createdAt)}</span>
                      </div>
                      <p>{c.text}</p>
                      <button
                        className="ugc-mod-comment-delete"
                        onClick={() => handleDeleteComment(c.id)}
                        title="Удалить комментарий"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="ugc-mod-modal-actions">
              {post.moderationStatus !== 'approved' && (
                <button className="ugc-mod-action-btn ugc-mod-action-btn--approve" onClick={onApprove}>
                  <CheckCircle size={18} />
                  Одобрить
                </button>
              )}
              {post.moderationStatus !== 'rejected' && (
                <button className="ugc-mod-action-btn ugc-mod-action-btn--reject" onClick={onReject}>
                  <XCircle size={18} />
                  Отклонить
                </button>
              )}
              <button className="ugc-mod-action-btn ugc-mod-action-btn--delete" onClick={onDelete}>
                <Trash2 size={18} />
                Удалить
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

function ConfirmModal({ title, message, onConfirm, onCancel, isLoading }) {
  return createPortal(
    <div className="ugc-mod-modal-overlay" onClick={onCancel}>
      <div className="ugc-mod-confirm" onClick={(e) => e.stopPropagation()}>
        <AlertCircle size={32} color="#ef4444" />
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="ugc-mod-confirm-actions">
          <button
            className="ugc-mod-confirm-btn ugc-mod-confirm-btn--secondary"
            onClick={onCancel}
            disabled={isLoading}
          >
            Отмена
          </button>
          <button
            className="ugc-mod-confirm-btn ugc-mod-confirm-btn--danger"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="spin" size={16} /> : 'Удалить'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

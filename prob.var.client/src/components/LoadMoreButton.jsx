import './LoadMoreButton.css';

export default function LoadMoreButton({ hasMore, loading, onClick, loadedCount }) {
  if (!hasMore) {
    if (loadedCount > 0) {
      return (
        <p className="load-more-end" role="status">
          Показаны все записи ({loadedCount})
        </p>
      );
    }
    return null;
  }

  return (
    <div className="load-more-wrap">
      <button
        type="button"
        className="btn-secondary load-more-btn"
        onClick={onClick}
        disabled={loading}
      >
        {loading ? 'Загрузка…' : 'Показать ещё'}
      </button>
    </div>
  );
}

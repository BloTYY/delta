export default function Skeleton({ variant = 'text', count = 1, className = '' }) {
  if (variant === 'product-grid') {
    return (
      <div className={`skeleton-grid ${className}`}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="skeleton-product-card">
            <div className="skeleton skeleton--image" />
            <div className="skeleton skeleton--title" />
            <div className="skeleton skeleton--price" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className={`skeleton-card ${className}`}>
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--text" />
        <div className="skeleton skeleton--text short" />
      </div>
    );
  }

  if (variant === 'page') {
    return (
      <div className={`skeleton-page ${className}`}>
        <div className="skeleton skeleton--heading" />
        <div className="skeleton skeleton--text" />
        <div className="skeleton skeleton--text" />
        <div className="skeleton skeleton--text short" />
      </div>
    );
  }

  if (variant === 'product-detail') {
    return (
      <div className={`skeleton-product-detail ${className}`}>
        <div className="skeleton-product-detail__grid">
          <div className="skeleton skeleton--image skeleton--detail-image" />
          <div className="skeleton-product-detail__info">
            <div className="skeleton skeleton--heading" style={{ width: '70%' }} />
            <div className="skeleton skeleton--text" style={{ width: '100%' }} />
            <div className="skeleton skeleton--text" style={{ width: '90%' }} />
            <div className="skeleton skeleton--text short" style={{ width: '60%' }} />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <div className="skeleton skeleton--text" style={{ width: '80px', height: '32px', borderRadius: '999px' }} />
              <div className="skeleton skeleton--text" style={{ width: '80px', height: '32px', borderRadius: '999px' }} />
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <div className="skeleton skeleton--title" style={{ width: '120px', marginBottom: '1rem' }} />
              <div className="skeleton skeleton--text" style={{ width: '180px', height: '48px', borderRadius: '12px' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`skeleton skeleton--${variant} ${className}`} />
      ))}
    </>
  );
}

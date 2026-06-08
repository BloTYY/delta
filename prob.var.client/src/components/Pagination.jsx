import { useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { usePagination } from '../hooks/usePagination';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import './Pagination.css';

/**
 * Универсальный компонент пагинации.
 *
 * Режимы:
 *  • "full"    — номера страниц + стрелки (для каталогов, таблиц)
 *  • "compact" — Load More + опциональный Infinite Scroll (для лент)
 *
 * Props:
 *  • totalItems            — общее число элементов
 *  • itemsPerPage          — элементов на страницу
 *  • currentPage           — текущая страница (1-based)
 *  • onPageChange(page)    — колбэк смены страницы
 *  • mode                  — 'full' | 'compact'
 *  • siblingCount          — сколько соседей рядом с текущей (default: 1)
 *  • showCounter           — показать "Показано X–Y из Z"
 *  • showPageSizeSelect    — показать селект "Показывать по"
 *  • pageSizeOptions       — массив вариантов для селекта (default: [20, 40, 60])
 *  • onPageSizeChange(n)   — колбэк смены размера страницы
 *  • hasMore               — для compact: есть ли ещё данные
 *  • onLoadMore()          — для compact: клик по "Показать ещё"
 *  • loading               — состояние загрузки
 *  • enableInfiniteScroll  — для compact: подгружать при скролле
 *  • scrollToTop           — скроллить вверх при смене страницы (default: true)
 */
export default function Pagination({
  totalItems,
  itemsPerPage,
  currentPage,
  onPageChange,
  mode = 'full',
  siblingCount = 1,
  showCounter = false,
  showPageSizeSelect = false,
  pageSizeOptions = [20, 40, 60],
  onPageSizeChange,
  hasMore = false,
  onLoadMore,
  loading = false,
  enableInfiniteScroll = false,
  scrollToTop = true,
}) {
  const { totalPages, range, startItem, endItem, hasPrevious, hasNext } =
    usePagination({ totalItems, itemsPerPage, currentPage, siblingCount });

  /* ── History API: синхронизируем URL с текущей страницей ── */
  useEffect(() => {
    const url = new URL(window.location.href);
    if (currentPage > 1) {
      url.searchParams.set('page', String(currentPage));
    } else {
      url.searchParams.delete('page');
    }
    const defaultSize = pageSizeOptions[0] ?? 20;
    if (itemsPerPage !== defaultSize) {
      url.searchParams.set('perPage', String(itemsPerPage));
    } else {
      url.searchParams.delete('perPage');
    }
    window.history.replaceState({}, '', url.pathname + url.search);
  }, [currentPage, itemsPerPage, pageSizeOptions]);

  const buildHref = useCallback(
    (page) => {
      const url = new URL(window.location.href);
      if (page > 1) {
        url.searchParams.set('page', String(page));
      } else {
        url.searchParams.delete('page');
      }
      const defaultSize = pageSizeOptions[0] ?? 20;
      if (itemsPerPage !== defaultSize) {
        url.searchParams.set('perPage', String(itemsPerPage));
      } else {
        url.searchParams.delete('perPage');
      }
      return url.pathname + url.search;
    },
    [itemsPerPage, pageSizeOptions]
  );

  const handlePageClick = useCallback(
    (e, page) => {
      e.preventDefault();
      if (page === currentPage || page < 1 || page > totalPages) return;
      window.history.pushState({}, '', buildHref(page));
      onPageChange(page);
      if (scrollToTop) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [currentPage, totalPages, onPageChange, buildHref, scrollToTop]
  );

  /* ── Infinite scroll (compact mode) ── */
  const observerRef = useIntersectionObserver(
    () => {
      if (enableInfiniteScroll && hasMore && !loading && onLoadMore) {
        onLoadMore();
      }
    },
    { threshold: 0.1, rootMargin: '200px' }
  );

  /* Не рендерим, если одна страница и нет данных для дозагрузки */
  if (totalPages <= 1 && !hasMore && mode === 'full') return null;
  if (totalItems === 0 && !hasMore) return null;

  return (
    <div className="pagination">
      {/* ── Тулбар: счетчик + селект ── */}
      {(showCounter || showPageSizeSelect) && (
        <div className="pagination-toolbar">
          {showPageSizeSelect && (
            <div className="pagination-page-size">
              <label htmlFor="page-size-select">Показывать по:</label>
              <select
                id="page-size-select"
                value={itemsPerPage}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  onPageSizeChange?.(n);
                }}
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          )}
          {showCounter && (
            <span className="pagination-counter" aria-live="polite">
              Показано {startItem}–{endItem} из {totalItems}
            </span>
          )}
        </div>
      )}

      {/* ── Full mode ── */}
      {mode === 'full' && (
        <nav aria-label="Навигация по страницам" className="pagination-nav">
          <span className="pagination-visually-hidden">
            Навигация по страницам
          </span>
          <ul className="pagination-list">
            {/* Назад */}
            <li>
              {hasPrevious ? (
                <a
                  href={buildHref(currentPage - 1)}
                  className="pagination-btn"
                  aria-label="Предыдущая страница"
                  rel="prev"
                  onClick={(e) => handlePageClick(e, currentPage - 1)}
                >
                  <ChevronLeft size={18} />
                </a>
              ) : (
                <button
                  type="button"
                  className="pagination-btn"
                  aria-label="Предыдущая страница (недоступно)"
                  disabled
                >
                  <ChevronLeft size={18} />
                </button>
              )}
            </li>

            {/* Номера страниц */}
            {range.map((item, idx) => (
              <li key={idx}>
                {item === '...' ? (
                  <span
                    className="pagination-ellipsis"
                    aria-hidden="true"
                  >
                    …
                  </span>
                ) : item === currentPage ? (
                  <span
                    className="pagination-link"
                    aria-current="page"
                    aria-label={`Текущая страница, страница ${item}`}
                  >
                    {item}
                  </span>
                ) : (
                  <a
                    href={buildHref(item)}
                    className="pagination-link"
                    aria-label={`Страница ${item}`}
                    onClick={(e) => handlePageClick(e, item)}
                  >
                    {item}
                  </a>
                )}
              </li>
            ))}

            {/* Вперед */}
            <li>
              {hasNext ? (
                <a
                  href={buildHref(currentPage + 1)}
                  className="pagination-btn"
                  aria-label="Следующая страница"
                  rel="next"
                  onClick={(e) => handlePageClick(e, currentPage + 1)}
                >
                  <ChevronRight size={18} />
                </a>
              ) : (
                <button
                  type="button"
                  className="pagination-btn"
                  aria-label="Следующая страница (недоступно)"
                  disabled
                >
                  <ChevronRight size={18} />
                </button>
              )}
            </li>
          </ul>
        </nav>
      )}

      {/* ── Compact mode ── */}
      {mode === 'compact' && (
        <div className="pagination-compact">
          {hasMore && (
            <button
              type="button"
              className="pagination-compact-btn"
              onClick={onLoadMore}
              disabled={loading}
              aria-label={
                loading ? 'Загрузка записей…' : 'Показать больше записей'
              }
            >
              {loading ? 'Загрузка…' : 'Показать ещё'}
            </button>
          )}
          {!hasMore && totalItems > 0 && (
            <p className="pagination-compact-end" role="status">
              Показаны все записи ({totalItems})
            </p>
          )}
          {enableInfiniteScroll && hasMore && (
            <div
              ref={observerRef}
              className="pagination-compact-observer"
              aria-hidden="true"
            />
          )}
        </div>
      )}
    </div>
  );
}

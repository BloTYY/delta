import { useMemo } from 'react';

/**
 * Хук для расчета диапазона страниц с умной логикой First-Last-Ellipsis.
 *
 * @param {Object} params
 * @param {number} params.totalItems   — общее количество элементов
 * @param {number} params.itemsPerPage — элементов на страницу
 * @param {number} params.currentPage  — текущая страница (1-based)
 * @param {number} [params.siblingCount=1] — сколько соседей показывать с каждой стороны от текущей
 *
 * @returns {Object}
 *   totalPages   — всего страниц
 *   range        — массив номеров страниц и строк '...'
 *   startItem    — номер первого элемента на текущей странице
 *   endItem      — номер последнего элемента на текущей странице
 *   hasPrevious  — есть ли предыдущая страница
 *   hasNext      — есть ли следующая страница
 */
export function usePagination({ totalItems, itemsPerPage, currentPage, siblingCount = 1 }) {
  return useMemo(() => {
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);

    const range = (() => {
      // Если страниц мало — показываем все
      if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
      }

      const pages = [];

      // Первая страница всегда видна
      pages.push(1);

      const leftSibling = Math.max(safePage - siblingCount, 2);
      const rightSibling = Math.min(safePage + siblingCount, totalPages - 1);

      // Левое многоточие
      if (leftSibling > 2) {
        pages.push('...');
      } else if (leftSibling === 2) {
        pages.push(2);
      }

      // Центральный диапазон
      for (let i = leftSibling; i <= rightSibling; i++) {
        if (i > 1 && i < totalPages) {
          pages.push(i);
        }
      }

      // Правое многоточие
      if (rightSibling < totalPages - 1) {
        pages.push('...');
      } else if (rightSibling === totalPages - 1) {
        pages.push(totalPages - 1);
      }

      // Последняя страница всегда видна
      if (totalPages > 1) {
        pages.push(totalPages);
      }

      return pages;
    })();

    const startItem = totalItems === 0 ? 0 : (safePage - 1) * itemsPerPage + 1;
    const endItem = Math.min(safePage * itemsPerPage, totalItems);

    return {
      totalPages,
      range,
      startItem,
      endItem,
      hasPrevious: safePage > 1,
      hasNext: safePage < totalPages,
    };
  }, [totalItems, itemsPerPage, currentPage, siblingCount]);
}

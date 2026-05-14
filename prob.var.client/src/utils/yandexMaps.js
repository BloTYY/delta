const YANDEX_MAP_API_KEY =
  import.meta.env.VITE_YANDEX_MAPS_API_KEY || '4f406aca-5242-493f-80f9-9105e9c2a827';

let yandexScriptPromise = null;

export function loadYandexMaps() {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.ymaps) return Promise.resolve(window.ymaps);
  if (yandexScriptPromise) return yandexScriptPromise;

  yandexScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-yandex-maps="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.ymaps), { once: true });
      existing.addEventListener('error', reject, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = `https://api-maps.yandex.ru/2.1/?apikey=${YANDEX_MAP_API_KEY}&lang=ru_RU`;
    script.async = true;
    script.defer = true;
    script.dataset.yandexMaps = 'true';
    script.onload = () => resolve(window.ymaps);
    script.onerror = reject;
    document.head.appendChild(script);
  });

  return yandexScriptPromise;
}

/** Второй аргумент конструктора Map: без кнопки «Открыть в Яндекс.Картах» и лишних уведомлений. */
export const YMAP_MAP_CONSTRUCTOR_OPTIONS = {
  suppressMapOpenBlock: true,
};

/** Минимальные элементы управления (без полноэкранного режима). */
export const YMAP_DEFAULT_CONTROLS = ['zoomControl'];

/**
 * Скрывает типичные промо-ссылки внутри контейнера карты (остаётся служебная подпись картографов).
 * @returns {function} отписка MutationObserver
 */
export function suppressEmbeddedMapPromoLinks(mapContainerEl) {
  if (!mapContainerEl || typeof MutationObserver === 'undefined') return () => {};

  const hide = () => {
    mapContainerEl.querySelectorAll('a[href*="yandex.ru/maps"]').forEach((a) => {
      const href = a.getAttribute('href') || '';
      const cls = a.getAttribute('class') || '';
      if (
        href.includes('maps.yandex.ru') &&
        (cls.includes('promo') ||
          cls.includes('__promo') ||
          /открыть|откройте|приложен/i.test(a.textContent || ''))
      ) {
        a.setAttribute('data-yandex-promo-hidden', '1');
        a.style.setProperty('display', 'none', 'important');
        a.style.setProperty('visibility', 'hidden', 'important');
      }
    });
  };

  hide();
  const mo = new MutationObserver(hide);
  mo.observe(mapContainerEl, { childList: true, subtree: true });
  return () => mo.disconnect();
}

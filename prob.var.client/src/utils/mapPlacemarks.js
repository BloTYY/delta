/**
 * Единый стиль меток: градиентный круг, белая обводка, буква (без балунов — только подсказка).
 * @param {typeof window.ymaps} ymaps
 * @param {'shop' | 'delivery' | 'courier'} type
 */
export function buildPlacemarkOptions(ymaps, type) {
  if (!ymaps?.templateLayoutFactory) {
    const colors = { shop: '#0d9488', delivery: '#e11d48', courier: '#7c3aed' };
    return {
      preset: 'islands#circleIcon',
      iconColor: colors[type] || colors.delivery,
    };
  }

  const spec = {
    shop: { a: '#115e59', b: '#2dd4bf', letter: 'М' },
    delivery: { a: '#9f1239', b: '#fb7185', letter: 'Д' },
    courier: { a: '#4c1d95', b: '#c4b5fd', letter: 'К' },
  }[type] || { a: '#9f1239', b: '#fb7185', letter: 'Д' };

  const html = `
<div style="width:46px;height:46px;margin:-40px 0 0 -23px;pointer-events:auto;filter:drop-shadow(0 6px 14px rgba(0,0,0,.22));">
  <svg width="46" height="46" viewBox="0 0 46 46" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="gp-${type}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${spec.b}"/>
        <stop offset="100%" style="stop-color:${spec.a}"/>
      </linearGradient>
    </defs>
    <circle cx="23" cy="23" r="19" fill="url(#gp-${type})" stroke="#ffffff" stroke-width="3"/>
    <text x="23" y="29" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="700" font-family="system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">${spec.letter}</text>
  </svg>
</div>`.trim();

  try {
    const IconLayout = ymaps.templateLayoutFactory.createClass(html);
    return {
      iconLayout: IconLayout,
      iconShape: {
        type: 'Circle',
        coordinates: [0, -23],
        radius: 20,
      },
    };
  } catch {
    const colors = { shop: '#0d9488', delivery: '#e11d48', courier: '#7c3aed' };
    return {
      preset: 'islands#circleIcon',
      iconColor: colors[type] || colors.delivery,
    };
  }
}

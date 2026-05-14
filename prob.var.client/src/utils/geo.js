/** Точка забора заказа курьером (магазин / склад). */
export const SHOP_PICKUP_COORDS = { lat: 56.074484, lng: 47.27475 };

export function parseCoord(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string') {
    const n = Number(String(v).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Координаты доставки из документа заказа (клиент / мобильное приложение). */
export function parseDeliveryCoords(orderData) {
  if (!orderData) return null;
  const lat = parseCoord(
    orderData.deliveryLatitude ?? orderData.deliveryLat ?? orderData.destinationLatitude
  );
  const lng = parseCoord(
    orderData.deliveryLongitude ?? orderData.deliveryLng ?? orderData.destinationLongitude
  );
  if (lat == null || lng == null || lat === 0 || lng === 0) return null;
  return { lat, lng };
}

export function buildDeliveryGeocodeQuery(orderData) {
  if (!orderData) return '';
  const parts = [
    orderData.deliveryPostalCode,
    orderData.deliveryCity,
    orderData.deliveryAddress,
  ].filter(Boolean);
  return parts.join(', ').trim();
}

/**
 * Разбор ответа обратного геокодирования Yandex Maps JS API 2.x → поля формы заказа.
 * @param {object} geoObject — GeoObject из результата ymaps.geocode
 * @returns {{ deliveryAddress: string, deliveryCity: string, deliveryPostalCode: string, formattedLine: string }}
 */
function yandexPropGet(props, key) {
  if (!props || typeof props.get !== 'function') return undefined;
  try {
    return props.get(key);
  } catch {
    return undefined;
  }
}

export function parseYandexGeocoderToFormFields(geoObject) {
  const empty = {
    deliveryAddress: '',
    deliveryCity: '',
    deliveryPostalCode: '',
    formattedLine: '',
  };
  if (!geoObject) return empty;

  try {
    let formattedLine = '';
    try {
      formattedLine =
        (typeof geoObject.getAddressLine === 'function' ? geoObject.getAddressLine() : '') ||
        yandexPropGet(geoObject.properties, 'text') ||
        yandexPropGet(geoObject.properties, 'name') ||
        '';
    } catch {
      formattedLine = '';
    }

    let meta =
      yandexPropGet(geoObject.properties, 'metaDataProperty.GeocoderMetaData') ?? null;
    if (!meta) {
      const mp = yandexPropGet(geoObject.properties, 'metaDataProperty');
      meta = mp?.GeocoderMetaData ?? null;
    }

    const addr = meta?.Address;
    const components = Array.isArray(addr?.Components) ? addr.Components : [];

    let postalDigits = '';
    let locality = '';
    let province = '';
    let street = '';
    let house = '';

    for (const c of components) {
      if (!c?.kind || c.name == null) continue;
      const kind = String(c.kind).toLowerCase();
      const name = String(c.name).trim();
      if (!name) continue;

      if (kind === 'postal_code') {
        postalDigits = name.replace(/\D/g, '').slice(0, 6);
      } else if (kind === 'locality') {
        locality = name;
      } else if (kind === 'province' || kind === 'administrative_area') {
        province = name;
      } else if (kind === 'street' || kind === 'thoroughfare' || kind === 'route') {
        street = name;
      } else if (kind === 'house' || kind === 'building') {
        house = house ? `${house}, ${name}` : name;
      }
    }

    const deliveryCity = (locality || province || '').trim();
    let deliveryAddress = [street, house].filter(Boolean).join(', ').trim();

    if (!deliveryAddress && addr?.formatted) {
      deliveryAddress = String(addr.formatted).trim();
    }
    if (!deliveryAddress) {
      deliveryAddress = String(formattedLine).trim();
    }

    let deliveryPostalCode = postalDigits.length === 6 ? postalDigits : '';
    if (!deliveryPostalCode && addr?.postal_code) {
      const d = String(addr.postal_code).replace(/\D/g, '').slice(0, 6);
      if (d.length === 6) deliveryPostalCode = d;
    }
    if (!deliveryPostalCode) {
      const m = String(formattedLine).match(/\b(\d{6})\b/);
      if (m) deliveryPostalCode = m[1];
    }

    return {
      deliveryAddress,
      deliveryCity,
      deliveryPostalCode,
      formattedLine: String(formattedLine).trim(),
    };
  } catch {
    return empty;
  }
}

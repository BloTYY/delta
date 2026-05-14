import { useEffect, useRef } from 'react';
import { SHOP_PICKUP_COORDS } from '../utils/geo';
import {
  loadYandexMaps,
  YMAP_DEFAULT_CONTROLS,
  YMAP_MAP_CONSTRUCTOR_OPTIONS,
  suppressEmbeddedMapPromoLinks,
} from '../utils/yandexMaps';
import { buildPlacemarkOptions } from '../utils/mapPlacemarks';

/** Yandex geocoder возвращает [долгота, широта]. */
function coordsFromGeocodeResult(geoObject) {
  const c = geoObject.geometry.getCoordinates();
  if (!Array.isArray(c) || c.length < 2) return null;
  return { lat: c[1], lng: c[0] };
}

/**
 * @param {object} props
 * @param {{ lat: number, lng: number, title?: string, subtitle?: string }} [props.pickup]
 * @param {{ lat?: number, lng?: number, title?: string, subtitle?: string }} [props.dropoff]
 * @param {string} [props.dropoffGeocodeQuery]
 * @param {{ lat: number, lng: number, title?: string, subtitle?: string }} [props.courier]
 */
export default function CourierMap({
  pickup = {
    ...SHOP_PICKUP_COORDS,
    title: 'Магазин',
    subtitle: 'Забор заказа',
  },
  dropoff = {},
  dropoffGeocodeQuery = '',
  courier,
}) {
  const mapRef = useRef(null);
  const mapInstRef = useRef(null);
  const pickupPmRef = useRef(null);
  const dropoffPmRef = useRef(null);
  const courierPmRef = useRef(null);
  const geocodedForQueryRef = useRef(null);
  const didFitBoundsRef = useRef(false);
  const promoStopRef = useRef(null);

  const dropLat =
    typeof dropoff.lat === 'number' && Number.isFinite(dropoff.lat) ? dropoff.lat : null;
  const dropLng =
    typeof dropoff.lng === 'number' && Number.isFinite(dropoff.lng) ? dropoff.lng : null;
  const hasDropCoords = dropLat != null && dropLng != null && dropLat !== 0 && dropLng !== 0;

  const cLat = courier?.lat;
  const cLng = courier?.lng;
  const hasCourier =
    typeof cLat === 'number' &&
    typeof cLng === 'number' &&
    Number.isFinite(cLat) &&
    Number.isFinite(cLng) &&
    cLat !== 0 &&
    cLng !== 0;

  useEffect(() => {
    return () => {
      promoStopRef.current?.();
      promoStopRef.current = null;
      if (mapInstRef.current) {
        try {
          mapInstRef.current.destroy();
        } catch {
          /* ignore */
        }
        mapInstRef.current = null;
      }
      pickupPmRef.current = null;
      dropoffPmRef.current = null;
      courierPmRef.current = null;
      geocodedForQueryRef.current = null;
      didFitBoundsRef.current = false;
      const host = mapRef.current;
      if (host) host.innerHTML = '';
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function sync() {
      try {
        const ymaps = await loadYandexMaps();
        if (cancelled || !mapRef.current || !ymaps) return;
        await new Promise((resolve) => ymaps.ready(resolve));
        if (cancelled || !mapRef.current) return;

        const pickupCenter = [pickup.lat, pickup.lng];
        const pickupHint = [pickup.title ?? 'Магазин', pickup.subtitle].filter(Boolean).join(' — ') || 'Магазин';
        const dropTitle = dropoff.title ?? 'Доставка';
        const dropSubtitle = dropoff.subtitle ?? '';
        const dropHint = [dropTitle, dropSubtitle].filter(Boolean).join(' — ');

        if (!mapInstRef.current) {
          const map = new ymaps.Map(
            mapRef.current,
            {
              center: pickupCenter,
              zoom: 12,
              controls: YMAP_DEFAULT_CONTROLS,
            },
            YMAP_MAP_CONSTRUCTOR_OPTIONS
          );
          mapInstRef.current = map;
          promoStopRef.current = suppressEmbeddedMapPromoLinks(mapRef.current);

          const pickupPm = new ymaps.Placemark(
            pickupCenter,
            { hintContent: pickupHint },
            {
              ...buildPlacemarkOptions(ymaps, 'shop'),
              hasBalloon: false,
              openHintOnHover: true,
            }
          );
          map.geoObjects.add(pickupPm);
          pickupPmRef.current = pickupPm;
        } else {
          const pm = pickupPmRef.current;
          if (pm?.geometry?.setCoordinates) pm.geometry.setCoordinates(pickupCenter);
          if (pm?.properties?.set) {
            pm.properties.set({ hintContent: pickupHint });
          }
        }

        const map = mapInstRef.current;

        const hadDropPm = !!dropoffPmRef.current;
        const hadCourierPm = !!courierPmRef.current;

        let resolvedDrop = hasDropCoords ? { lat: dropLat, lng: dropLng } : null;

        if (!resolvedDrop && dropoffGeocodeQuery?.trim()) {
          if (geocodedForQueryRef.current?.query === dropoffGeocodeQuery.trim()) {
            resolvedDrop = geocodedForQueryRef.current.coords;
          } else {
            try {
              const res = await ymaps.geocode(dropoffGeocodeQuery.trim(), { results: 1 });
              if (cancelled) return;
              const first = res.geoObjects.get(0);
              const parsed = first ? coordsFromGeocodeResult(first) : null;
              if (parsed) {
                geocodedForQueryRef.current = {
                  query: dropoffGeocodeQuery.trim(),
                  coords: parsed,
                };
                resolvedDrop = parsed;
              }
            } catch {
              geocodedForQueryRef.current = null;
            }
          }
        } else if (hasDropCoords) {
          geocodedForQueryRef.current = null;
        }

        if (resolvedDrop) {
          const pos = [resolvedDrop.lat, resolvedDrop.lng];
          if (!dropoffPmRef.current) {
            const pm = new ymaps.Placemark(
              pos,
              { hintContent: dropHint },
              {
                ...buildPlacemarkOptions(ymaps, 'delivery'),
                hasBalloon: false,
                openHintOnHover: true,
              }
            );
            map.geoObjects.add(pm);
            dropoffPmRef.current = pm;
          } else {
            const pm = dropoffPmRef.current;
            if (pm.geometry?.setCoordinates) pm.geometry.setCoordinates(pos);
            if (pm.properties?.set) {
              pm.properties.set({ hintContent: dropHint });
            }
          }
        } else if (dropoffPmRef.current) {
          map.geoObjects.remove(dropoffPmRef.current);
          dropoffPmRef.current = null;
        }

        const courierTitle = courier?.title ?? 'Курьер';
        const courierSubtitle = courier?.subtitle ?? '';
        const courierHint = [courierTitle, courierSubtitle].filter(Boolean).join(' — ');

        if (hasCourier) {
          const cpos = [cLat, cLng];
          if (!courierPmRef.current) {
            const pm = new ymaps.Placemark(
              cpos,
              { hintContent: courierHint },
              {
                ...buildPlacemarkOptions(ymaps, 'courier'),
                hasBalloon: false,
                openHintOnHover: true,
              }
            );
            map.geoObjects.add(pm);
            courierPmRef.current = pm;
          } else {
            const pm = courierPmRef.current;
            if (pm.geometry?.setCoordinates) pm.geometry.setCoordinates(cpos);
            if (pm.properties?.set) {
              pm.properties.set({ hintContent: courierHint });
            }
          }
        } else if (courierPmRef.current) {
          map.geoObjects.remove(courierPmRef.current);
          courierPmRef.current = null;
        }

        const hasDropPm = !!dropoffPmRef.current;
        const hasCourierPm = !!courierPmRef.current;
        const bounds = map.geoObjects.getBounds();
        const shouldRefit =
          bounds &&
          (!didFitBoundsRef.current ||
            (hasDropPm && !hadDropPm) ||
            (hasCourierPm && !hadCourierPm));
        if (shouldRefit) {
          map.setBounds(bounds, { checkZoomRange: true, zoomMargin: 48 });
          didFitBoundsRef.current = true;
        }
      } catch (err) {
        console.error('Yandex Maps error:', err);
      }
    }

    sync();

    return () => {
      cancelled = true;
    };
  }, [
    pickup.lat,
    pickup.lng,
    pickup.title,
    pickup.subtitle,
    dropLat,
    dropLng,
    hasDropCoords,
    dropoff.title,
    dropoff.subtitle,
    dropoffGeocodeQuery,
    hasCourier,
    cLat,
    cLng,
    courier?.title,
    courier?.subtitle,
  ]);

  return (
    <div
      ref={mapRef}
      className="yandex-map-shell"
      style={{ height: 320, width: '100%', borderRadius: '16px', overflow: 'hidden' }}
    />
  );
}

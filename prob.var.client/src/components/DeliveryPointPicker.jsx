import { useEffect, useRef, useState } from 'react';
import { SHOP_PICKUP_COORDS, parseYandexGeocoderToFormFields } from '../utils/geo';
import {
  loadYandexMaps,
  YMAP_DEFAULT_CONTROLS,
  YMAP_MAP_CONSTRUCTOR_OPTIONS,
  suppressEmbeddedMapPromoLinks,
} from '../utils/yandexMaps';
import { buildPlacemarkOptions } from '../utils/mapPlacemarks';
import './DeliveryPointPicker.css';

/**
 * Карта: клик ставит метку доставки, метку можно перетащить.
 * @param {{ lat: number, lng: number } | null} value
 * @param {(coords: { lat: number, lng: number }) => void} onChange
 * @param {(fields: { deliveryAddress: string, deliveryCity: string, deliveryPostalCode: string }) => void} [onGeocodedFields]
 */
export default function DeliveryPointPicker({ value, onChange, onGeocodedFields }) {
  const mapHostRef = useRef(null);
  const mapInstRef = useRef(null);
  const placemarkRef = useRef(null);
  const promoStopRef = useRef(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onGeocodedFieldsRef = useRef(onGeocodedFields);
  onGeocodedFieldsRef.current = onGeocodedFields;

  const [addressLine, setAddressLine] = useState('');
  const [geoBusy, setGeoBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!mapHostRef.current) return undefined;

    async function run() {
      try {
        const ymaps = await loadYandexMaps();
        if (cancelled || !mapHostRef.current) return;
        await new Promise((resolve) => ymaps.ready(resolve));
        if (cancelled || !mapHostRef.current) return;

        const host = mapHostRef.current;

        const startCenter = value
          ? [value.lat, value.lng]
          : [SHOP_PICKUP_COORDS.lat, SHOP_PICKUP_COORDS.lng];
        const startZoom = value ? 15 : 11;

        let map;
        try {
          map = new ymaps.Map(
            host,
            {
              center: startCenter,
              zoom: startZoom,
              controls: YMAP_DEFAULT_CONTROLS,
            },
            YMAP_MAP_CONSTRUCTOR_OPTIONS
          );
        } catch (err) {
          console.error('Yandex Map init (checkout):', err);
          return;
        }
        mapInstRef.current = map;
      promoStopRef.current = suppressEmbeddedMapPromoLinks(host);

      if (typeof map.container?.fitToViewport === 'function') {
        requestAnimationFrame(() => {
          if (!cancelled && mapInstRef.current === map) {
            map.container.fitToViewport();
          }
        });
      }

      const reverseGeocode = (lat, lng) => {
        setGeoBusy(true);
        setAddressLine('');
        ymaps
          .geocode([lat, lng], { results: 1 })
          .then((res) => {
            if (cancelled) return;
            const o = res.geoObjects.get(0);
            let line = '';
            try {
              line =
                (typeof o?.getAddressLine === 'function' ? o.getAddressLine() : '') || '';
            } catch {
              line = '';
            }
            setAddressLine(String(line || '').trim());
            try {
              const parsed = parseYandexGeocoderToFormFields(o);
              onGeocodedFieldsRef.current?.({
                deliveryAddress: parsed.deliveryAddress,
                deliveryCity: parsed.deliveryCity,
                deliveryPostalCode: parsed.deliveryPostalCode,
              });
            } catch {
              /* не валим страницу из‑за формата ответа геокодера */
            }
          })
          .catch(() => {
            if (!cancelled) setAddressLine('');
          })
          .finally(() => {
            if (!cancelled) setGeoBusy(false);
          });
      };

      const placeMarker = (lat, lng) => {
        const pos = [lat, lng];
        if (!placemarkRef.current) {
          const pm = new ymaps.Placemark(
            pos,
            { hintContent: 'Точка доставки — перетащите при необходимости' },
            {
              ...buildPlacemarkOptions(ymaps, 'delivery'),
              draggable: true,
              hasBalloon: false,
              openHintOnHover: true,
              zIndex: 2500,
            }
          );
          pm.events.add('dragend', () => {
            const c = pm.geometry.getCoordinates();
            const la = c[0];
            const ln = c[1];
            onChangeRef.current({ lat: la, lng: ln });
            reverseGeocode(la, ln);
          });
          map.geoObjects.add(pm);
          placemarkRef.current = pm;
        } else {
          placemarkRef.current.geometry.setCoordinates(pos);
        }
        onChangeRef.current({ lat: pos[0], lng: pos[1] });
        reverseGeocode(pos[0], pos[1]);
      };

      map.events.add('click', (e) => {
        const c = e.get('coords');
        placeMarker(c[0], c[1]);
      });

        if (value && typeof value.lat === 'number' && typeof value.lng === 'number') {
          placeMarker(value.lat, value.lng);
        }
      } catch (err) {
        console.error('DeliveryPointPicker:', err);
      }
    }

    run();

    return () => {
      cancelled = true;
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
      placemarkRef.current = null;
      const host = mapHostRef.current;
      if (host) host.innerHTML = '';
    };
    // Карта создаётся один раз; координаты передаём через onChange.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- см. выше
  }, []);

  return (
    <div className="delivery-point-picker">
      <p className="delivery-point-picker__title">Точка на карте</p>
      <p className="delivery-point-picker__explain">
        Нажмите на карту, чтобы указать место доставки. Метку можно перетащить.
      </p>
      <div ref={mapHostRef} className="delivery-point-picker__map yandex-map-shell" />
      <div className="delivery-point-picker__status" aria-live="polite">
        {geoBusy && <span className="delivery-point-picker__muted">Определяем адрес…</span>}
        {!geoBusy && addressLine && (
          <span className="delivery-point-picker__address">{addressLine}</span>
        )}
        {!geoBusy && !addressLine && value && (
          <span className="delivery-point-picker__muted">
            Координаты: {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
          </span>
        )}
        {!geoBusy && !addressLine && !value && (
          <span className="delivery-point-picker__muted">Метка ещё не выбрана</span>
        )}
      </div>
    </div>
  );
}

import { useState, useEffect, useRef, useCallback } from 'react';

export default function PriceRange({ min, max, value, onChange }) {
  const [local, setLocal] = useState(value);
  const [activeThumb, setActiveThumb] = useState(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  const minVal = local[0];
  const maxVal = local[1];
  const range = max - min || 1;

  // Шаг пропорционален диапазону, минимум 1
  const step = Math.max(1, Math.round(range / 50));
  // Минимальный зазор между ползунками — 2 шага, но не менее 2% от диапазона
  const minGap = Math.max(step * 2, Math.round(range * 0.02));

  const commitChange = useCallback(
    (next) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        onChange(next);
      }, 150);
    },
    [onChange]
  );

  const handleMin = (e) => {
    const raw = Number(e.target.value);
    const v = Math.min(raw, maxVal - minGap);
    const clamped = Math.max(min, v);
    const next = [clamped, maxVal];
    setLocal(next);
  };

  const handleMax = (e) => {
    const raw = Number(e.target.value);
    const v = Math.max(raw, minVal + minGap);
    const clamped = Math.min(max, v);
    const next = [minVal, clamped];
    setLocal(next);
  };

  const handleCommit = () => {
    commitChange(local);
    setActiveThumb(null);
  };

  const minPercent = ((minVal - min) / range) * 100;
  const maxPercent = ((maxVal - min) / range) * 100;

  return (
    <div className="price-range">
      <div className="price-range__values">
        <span>{minVal.toLocaleString('ru-RU')} ₽</span>
        <span>{maxVal.toLocaleString('ru-RU')} ₽</span>
      </div>
      <div className="price-range__slider">
        <div className="price-range__track" />
        <div
          className="price-range__fill"
          style={{ left: `${minPercent}%`, width: `${maxPercent - minPercent}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={minVal}
          onChange={handleMin}
          onMouseDown={() => setActiveThumb('min')}
          onTouchStart={() => setActiveThumb('min')}
          onMouseUp={handleCommit}
          onTouchEnd={handleCommit}
          className={`price-range__input price-range__input--min ${activeThumb === 'min' ? 'is-active' : ''}`}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={maxVal}
          onChange={handleMax}
          onMouseDown={() => setActiveThumb('max')}
          onTouchStart={() => setActiveThumb('max')}
          onMouseUp={handleCommit}
          onTouchEnd={handleCommit}
          className={`price-range__input price-range__input--max ${activeThumb === 'max' ? 'is-active' : ''}`}
        />
      </div>
    </div>
  );
}

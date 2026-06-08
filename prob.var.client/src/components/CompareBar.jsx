import { useCompare } from '../contexts/CompareContext';
import { Scale, X, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CompareBar() {
  const { items, remove, clear } = useCompare();

  if (items.length === 0) return null;

  return (
    <div className="compare-bar">
      <div className="compare-bar__inner">
        <div className="compare-bar__info">
          <Scale size={18} />
          <span>
            <strong>{items.length}</strong> {items.length === 1 ? 'товар' : items.length < 5 ? 'товара' : 'товаров'} к сравнению
          </span>
        </div>
        <div className="compare-bar__thumbs">
          {items.map((item) => (
            <div key={item.id} className="compare-bar__thumb">
              {item.imageUrl && <img decoding="async" src={item.imageUrl} alt={item.name} loading="lazy" />}
              <button
                type="button"
                className="compare-bar__remove"
                onClick={() => remove(item.id)}
                title="Удалить"
              >
                <X size={10} />
              </button>
            </div>
          ))}
        </div>
        <div className="compare-bar__actions">
          <button type="button" className="compare-bar__clear" onClick={clear}>
            Очистить
          </button>
          <Link to="/compare" className="btn-primary compare-bar__link">
            Сравнить
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}

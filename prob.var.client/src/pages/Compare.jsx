import { Link } from 'react-router-dom';
import { useCompare } from '../contexts/CompareContext';
import { EmptyState } from '../components/ui';
import { X } from 'lucide-react';
import './Compare.css';

export default function Compare() {
  const { items, remove, clear } = useCompare();

  if (items.length === 0) {
    return (
      <div className="compare-page">
        <div className="container">
          <h1 className="page-header">Сравнение товаров</h1>
          <EmptyState
            icon="search"
            title="Нет товаров для сравнения"
            description="Добавьте товары из каталога, чтобы сравнить их характеристики."
            action={<Link to="/catalog" className="btn-primary">В каталог</Link>}
          />
        </div>
      </div>
    );
  }

  const fields = [
    { label: 'Цена', key: 'price', fmt: (v, i) => {
      const price = Number(v) || 0;
      const discount = Number(i.discountPrice);
      const hasDiscount = discount > 0 && discount < price;
      return hasDiscount ? (
        <>
          <span className="old-price">{price.toLocaleString('ru-RU')} ₽</span>
          <span className="new-price">{discount.toLocaleString('ru-RU')} ₽</span>
        </>
      ) : (
        <span>{price.toLocaleString('ru-RU')} ₽</span>
      );
    }},
    { label: 'Категория', key: 'category' },
    { label: 'Вид рыбы', key: 'fishType' },
    { label: 'Наличие', key: 'stockQuantity', fmt: (v) => (v > 0 ? `В наличии (${v} шт.)` : 'Нет в наличии') },
  ];

  return (
    <div className="compare-page">
      <div className="container">
        <div className="compare-header">
          <h1 className="page-header">Сравнение товаров</h1>
          <button type="button" className="btn-secondary" onClick={clear}>
            <X size={14} />
            Очистить
          </button>
        </div>

        <div className="compare-table-wrap">
          <div className="compare-table">
            <div className="compare-row compare-row--header">
              <div className="compare-cell compare-cell--label">Характеристика</div>
              {items.map((item) => (
                <div key={item.id} className="compare-cell compare-cell--product">
                  <div className="compare-product-header">
                    {item.imageUrl && (
                      <img decoding="async" src={item.imageUrl} alt={item.name} className="compare-product-img" loading="lazy" />
                    )}
                    <Link to={`/product/${item.id}`} className="compare-product-name">
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      className="compare-product-remove"
                      onClick={() => remove(item.id)}
                      title="Удалить"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {fields.map((field) => (
              <div key={field.key} className="compare-row">
                <div className="compare-cell compare-cell--label">{field.label}</div>
                {items.map((item) => (
                  <div key={item.id} className="compare-cell">
                    {field.fmt ? field.fmt(item[field.key], item) : (item[field.key] || '—')}
                  </div>
                ))}
              </div>
            ))}

            <div className="compare-row">
              <div className="compare-cell compare-cell--label" />
              {items.map((item) => (
                <div key={item.id} className="compare-cell">
                  <Link to={`/product/${item.id}`} className="btn-primary btn-sm">
                    Перейти к товару
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  getProducts,
  getCategories,
  getFishTypes,
  getFishTypesByCategory,
  getCategoriesByFishType
} from '../services/firebase';
import './Catalog.css';

const CATALOG_PAGE_SIZE = 10;

export default function Catalog() {
  const [category, setCategory] = useState('');
  const [fishType, setFishType] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data: productsData, isLoading, isError, error } = useQuery({
    queryKey: ['products', category, fishType, search, page],
    queryFn: () =>
      getProducts({
        category: category || undefined,
        fishType: fishType || undefined,
        search: search || undefined,
        page,
        pageSize: CATALOG_PAGE_SIZE,
      }),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const { data: categoriesByFishType } = useQuery({
    queryKey: ['categories-by-fish-type', fishType],
    queryFn: () => getCategoriesByFishType(fishType),
    enabled: !!fishType,
  });

  const { data: fishTypes } = useQuery({
    queryKey: ['fish-types'],
    queryFn: getFishTypes,
  });

  const { data: fishTypesByCategory } = useQuery({
    queryKey: ['fish-types-by-category', category],
    queryFn: () => getFishTypesByCategory(category),
    enabled: !!category,
  });

  const effectiveCategories = categoriesByFishType ?? categories ?? [];
  const effectiveFishTypes = fishTypesByCategory ?? fishTypes ?? [];

  useEffect(() => {
    if (!category || !fishType) return;
    if (!fishTypesByCategory) return;
    if (fishType && !fishTypesByCategory.includes(fishType)) {
      setFishType('');
      setPage(1);
    }
  }, [category, fishType, fishTypesByCategory]);

  useEffect(() => {
    if (!category || !fishType) return;
    if (!categoriesByFishType) return;
    if (category && !categoriesByFishType.includes(category)) {
      setCategory('');
      setPage(1);
    }
  }, [fishType, category, categoriesByFishType]);

  return (
    <div className="catalog">
      <div className="container">
        <h1>Каталог товаров</h1>

        <div className="filters">
          <input
            type="text"
            placeholder="Поиск товаров..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="search-input"
          />
          
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="filter-select"
          >
            <option value="">Все категории</option>
            {(effectiveCategories || []).map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          
          <select
            value={fishType}
            onChange={(e) => {
              setFishType(e.target.value);
              setPage(1);
            }}
            className="filter-select"
          >
            <option value="">Все виды рыбы</option>
            {(effectiveFishTypes || []).map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {productsData && productsData.totalCount > 0 && (
          <div className="results-info">
            <p>Найдено товаров: <strong>{productsData.totalCount}</strong></p>
          </div>
        )}

        {isError ? (
          <div className="empty-state">
            <div className="empty-icon">⚠️</div>
            <h2>Ошибка загрузки каталога</h2>
            <p>{error?.message || 'Проверьте консоль браузера (F12). Если Firestore просит создать индекс — выполните в папке prob.var.client: firebase deploy --only firestore'}</p>
          </div>
        ) : isLoading ? (
          <div className="loading">Загрузка...</div>
        ) : (
          <>
            {productsData?.products && productsData.products.length > 0 ? (
              <>
                <div className="products-grid">
                  {productsData.products.map(product => (
                    <Link key={product.id} to={`/product/${product.id}`} className="product-card">
                      <div className="product-image-wrapper">
                        {(product.stockQuantity ?? 0) <= 0 ? (
                          <div className="outofstock-placeholder">
                            <span className="outofstock-placeholder__dash">−</span>
                          </div>
                        ) : (
                          product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} />
                          ) : (
                            <div className="product-image-empty">Нет фото</div>
                          )
                        )}
                        {product.isExclusive && (
                          <span className="exclusive-badge">Эксклюзив</span>
                        )}
                        {(() => {
                          const price = Number(product.price);
                          const discountPrice = Number(product.discountPrice);
                          const hasValidDiscount = price > 0 && discountPrice > 0 && discountPrice < price && (product.stockQuantity ?? 0) > 0;
                          const percent = hasValidDiscount ? Math.round((1 - discountPrice / price) * 100) : 0;
                          return hasValidDiscount && percent > 0 ? (
                            <span className="discount-badge">-{percent}%</span>
                          ) : null;
                        })()}
                      </div>
                      <div className="product-info">
                        <h3>{product.name}</h3>
                        {product.fishType && (
                          <p className="product-type">{product.fishType}</p>
                        )}
                        <div className="price">
                          {(() => {
                            const price = Number(product.price) || 0;
                            const discountPrice = Number(product.discountPrice);
                            const hasValidDiscount = price > 0 && discountPrice > 0 && discountPrice < price;
                            return hasValidDiscount ? (
                              <>
                                <span className="old-price">{price.toLocaleString('ru-RU')} ₽</span>
                                <span className="new-price">{discountPrice.toLocaleString('ru-RU')} ₽</span>
                              </>
                            ) : (
                              <span>{price.toLocaleString('ru-RU')} ₽</span>
                            );
                          })()}
                        </div>
                        {product.stockQuantity > 0 ? (
                          <p className="stock-info">В наличии: {product.stockQuantity} шт.</p>
                        ) : (
                          <p className="stock-info stock-info-out">Нет в наличии</p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>

                {productsData.totalCount > CATALOG_PAGE_SIZE && (
                  <div className="pagination">
                    <button
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Назад
                    </button>
                    <span>
                      Страница {page} из {Math.ceil(productsData.totalCount / CATALOG_PAGE_SIZE)}
                    </span>
                    <button
                      disabled={page >= Math.ceil(productsData.totalCount / CATALOG_PAGE_SIZE)}
                      onClick={() => setPage(page + 1)}
                    >
                      Вперед
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h2>Товары не найдены</h2>
                <p>Попробуйте изменить параметры поиска или фильтры.</p>
                <button 
                  onClick={() => {
                    setSearch('');
                    setCategory('');
                    setFishType('');
                    setPage(1);
                  }}
                  className="btn-primary"
                >
                  Сбросить фильтры
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}


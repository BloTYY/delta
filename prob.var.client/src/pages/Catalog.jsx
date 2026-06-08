import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal, ShoppingCart, Scale, Check, Minus } from 'lucide-react';
import { useCompare } from '../contexts/CompareContext';
import { useToast } from '../contexts/ToastContext';
import TiltCard from '../components/TiltCard';
import {
  getProducts,
  getCategories,
  getFishTypes,
  getFishTypesByCategory,
  getCategoriesByFishType,
} from '../services/firebase';
import { Skeleton, EmptyState } from '../components/ui';
import PriceRange from '../components/PriceRange';
import Pagination from '../components/Pagination';
import './Catalog.css';

const DEFAULT_PAGE_SIZE = 10;

export default function Catalog() {
  const { addToast } = useToast();
  const { add: addCompare, remove: removeCompare, isCompared } = useCompare();
  const [category, setCategory] = useState('');
  const [fishType, setFishType] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [priceRange, setPriceRange] = useState([0, 50000]);
  const [priceLimits, setPriceLimits] = useState([0, 50000]);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const { data: productsData, isLoading, isError, error } = useQuery({
    queryKey: ['products', category, fishType, search, page, pageSize],
    queryFn: () =>
      getProducts({
        category: category || undefined,
        fishType: fishType || undefined,
        search: search || undefined,
        page,
        pageSize,
      }),
    placeholderData: (previousData) => previousData,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  });

  const { data: categoriesByFishType } = useQuery({
    queryKey: ['categories-by-fish-type', fishType],
    queryFn: () => getCategoriesByFishType(fishType),
    enabled: !!fishType,
  });

  const { data: fishTypes } = useQuery({
    queryKey: ['fish-types'],
    queryFn: getFishTypes,
    staleTime: 5 * 60 * 1000,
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
    if (productsData?.products?.length > 0) {
      const prices = productsData.products.map((p) => Number(p.discountPrice || p.price) || 0);
      const max = Math.max(...prices, 1000);
      const roundedMax = Math.ceil(max / 1000) * 1000;
      setPriceLimits([0, roundedMax]);
      setPriceRange((prev) => [prev[0], Math.min(prev[1], roundedMax)]);
    }
  }, [productsData]);

  const filteredProducts = useMemo(() => {
    return (productsData?.products || []).filter((p) => {
      const price = Number(p.discountPrice || p.price) || 0;
      return price >= priceRange[0] && price <= priceRange[1];
    });
  }, [productsData, priceRange]);

  const filteredTotal = filteredProducts.length;
  const totalPages = Math.ceil(filteredTotal / pageSize) || 1;
  const start = (page - 1) * pageSize;
  const pagedProducts = filteredProducts.slice(start, start + pageSize);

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
        <h1 className="page-header">Каталог товаров</h1>

        <div className="filters">
          <div className="search-input-wrapper">
            <Search size={18} className="search-input-icon" />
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
          </div>

          <div className="filter-select-wrapper">
            <SlidersHorizontal size={16} className="filter-select-icon" />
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
          </div>

          <div className="filter-select-wrapper">
            <SlidersHorizontal size={16} className="filter-select-icon" />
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

          <div className="filter-price-wrapper">
            <PriceRange
              min={priceLimits[0]}
              max={priceLimits[1]}
              value={priceRange}
              onChange={(v) => {
                setPriceRange(v);
                setPage(1);
              }}
            />
          </div>
        </div>

        {productsData && productsData.totalCount > 0 && (
          <div className="results-info">
            <p>Найдено товаров: <strong>{productsData.totalCount}</strong></p>
          </div>
        )}

        {isError ? (
          <EmptyState
            icon="alert"
            title="Ошибка загрузки каталога"
            description={error?.message || 'Проверьте консоль браузера (F12). Если Firestore просит создать индекс — выполните в папке prob.var.client: firebase deploy --only firestore'}
          />
        ) : isLoading ? (
          <Skeleton variant="product-grid" count={pageSize} />
        ) : (
          <>
            {pagedProducts.length > 0 ? (
              <>
                <div className="products-grid">
                  {pagedProducts.map((product) => (
                    <TiltCard key={product.id} className="product-card" tiltAmount={6}>
                      <Link to={`/product/${product.id}`} className="product-card__link">
                        <div className="product-image-wrapper">
                          {(product.stockQuantity ?? 0) <= 0 ? (
                            <div className="outofstock-placeholder">
                              <Minus size={32} strokeWidth={3} className="outofstock-placeholder__dash" />
                            </div>
                          ) : product.imageUrl ? (
                            <img decoding="async" src={product.imageUrl} alt={product.name} loading="lazy" />
                          ) : (
                            <div className="product-image-empty">Нет фото</div>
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
                                  <span className="old-price">{price.toLocaleString('ru-RU')} ₽</span>{' '}
                                  <span className="new-price">{discountPrice.toLocaleString('ru-RU')} ₽</span>
                                </>
                              ) : (
                                <span>{price.toLocaleString('ru-RU')} ₽</span>
                              );
                            })()}
                          </div>
                          {product.stockQuantity > 0 ? (
                            <div className="stock-info">
                              <span className="stock-badge stock-badge--in"><Check size={14} strokeWidth={3} /></span>
                              В наличии: {product.stockQuantity} шт.
                            </div>
                          ) : (
                            <div className="stock-info stock-info-out">
                              <span className="stock-badge stock-badge--out"><Minus size={14} strokeWidth={3} /></span>
                              Нет в наличии
                            </div>
                          )}
                        </div>
                      </Link>
                      <div className="product-card__actions">
                        {product.stockQuantity > 0 && (
                          <button
                            type="button"
                            className="product-card__add"
                            onClick={(e) => {
                              e.stopPropagation();
                              try {
                                const cart = JSON.parse(localStorage.getItem('cart') || '[]');
                                const existing = cart.find((i) => i.productId === product.id);
                                if (existing) {
                                  existing.quantity = Math.min(existing.quantity + 1, product.stockQuantity);
                                } else {
                                  cart.push({
                                    productId: product.id,
                                    name: product.name,
                                    price: product.price,
                                    discountPrice: product.discountPrice,
                                    imageUrl: product.imageUrl,
                                    quantity: 1,
                                    stockQuantity: product.stockQuantity,
                                  });
                                }
                                localStorage.setItem('cart', JSON.stringify(cart));
                                window.dispatchEvent(new Event('cart-change'));
                                addToast(`${product.name} добавлен в корзину`, 'success');
                              } catch {
                                addToast('Не удалось добавить в корзину', 'error');
                              }
                            }}
                          >
                            <ShoppingCart size={16} />
                            В корзину
                          </button>
                        )}
                        <button
                          type="button"
                          className={`product-card__compare ${isCompared(product.id) ? 'active' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isCompared(product.id)) {
                              removeCompare(product.id);
                              addToast('Удалено из сравнения', 'info');
                            } else {
                              addCompare({
                                id: product.id,
                                name: product.name,
                                price: product.price,
                                discountPrice: product.discountPrice,
                                imageUrl: product.imageUrl,
                                category: product.category,
                                fishType: product.fishType,
                                stockQuantity: product.stockQuantity,
                              });
                              addToast(`${product.name} добавлен в сравнение`, 'success');
                            }
                          }}
                          title="Сравнить"
                        >
                          <Scale size={16} />
                        </button>
                      </div>
                    </TiltCard>
                  ))}
                </div>

                <Pagination
                  totalItems={filteredTotal}
                  itemsPerPage={pageSize}
                  currentPage={page}
                  onPageChange={setPage}
                  showCounter
                  showPageSizeSelect
                  pageSizeOptions={[10, 20, 40]}
                  onPageSizeChange={(n) => {
                    setPageSize(n);
                    setPage(1);
                  }}
                />
              </>
            ) : (
              <EmptyState
                icon="search"
                title="Товары не найдены"
                description="Попробуйте изменить параметры поиска или фильтры."
                action={
                  <button
                    onClick={() => {
                      setSearch('');
                      setCategory('');
                      setFishType('');
                      setPriceRange([0, priceLimits[1]]);
                      setPage(1);
                    }}
                    className="btn-primary"
                  >
                    Сбросить фильтры
                  </button>
                }
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

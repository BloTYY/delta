import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import './Catalog.css';

export default function Catalog() {
  const [category, setCategory] = useState('');
  const [fishType, setFishType] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['products', category, fishType, search, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: page.toString() });
      if (category) params.append('category', category);
      if (fishType) params.append('fishType', fishType);
      if (search) params.append('search', search);
      const response = await api.get(`/products?${params}`);
      return response.data;
    }
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await api.get('/products/categories');
      return response.data;
    }
  });

  const { data: fishTypes } = useQuery({
    queryKey: ['fish-types'],
    queryFn: async () => {
      const response = await api.get('/products/fish-types');
      return response.data;
    }
  });

  return (
    <div className="catalog">
      <div className="container">
        <h1>Каталог товаров</h1>
        
        <div className="catalog-info">
          <div className="info-card">
            <div className="info-icon">🐟</div>
            <div>
              <h3>Свежая рыба</h3>
              <p>Высокое качество</p>
            </div>
          </div>
          <div className="info-card">
            <div className="info-icon">🚚</div>
            <div>
              <h3>Быстрая доставка</h3>
              <p>По всей России</p>
            </div>
          </div>
          <div className="info-card">
            <div className="info-icon">⭐</div>
            <div>
              <h3>Гарантия качества</h3>
              <p>Сертифицировано</p>
            </div>
          </div>
        </div>
        
        {categories && categories.length > 0 && (
          <div className="category-cards">
            <h2>Категории</h2>
            <div className="categories-grid">
              <div 
                className={`category-card ${!category ? 'active' : ''}`}
                onClick={() => {
                  setCategory('');
                  setPage(1);
                }}
              >
                <div className="category-icon">🐟</div>
                <h3>Все товары</h3>
              </div>
              {categories.map(cat => (
                <div
                  key={cat}
                  className={`category-card ${category === cat ? 'active' : ''}`}
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                >
                  <div className="category-icon">🐠</div>
                  <h3>{cat}</h3>
                </div>
              ))}
            </div>
          </div>
        )}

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
            {categories?.map(cat => (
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
            {fishTypes?.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {productsData && productsData.totalCount > 0 && (
          <div className="results-info">
            <p>Найдено товаров: <strong>{productsData.totalCount}</strong></p>
          </div>
        )}

        {isLoading ? (
          <div className="loading">Загрузка...</div>
        ) : (
          <>
            {productsData?.products && productsData.products.length > 0 ? (
              <>
                <div className="products-grid">
                  {productsData.products.map(product => (
                    <Link key={product.id} to={`/product/${product.id}`} className="product-card">
                      <div className="product-image-wrapper">
                        {product.imageUrl && (
                          <img src={product.imageUrl} alt={product.name} />
                        )}
                        {product.isExclusive && (
                          <span className="exclusive-badge">Эксклюзив</span>
                        )}
                        {product.discountPrice && (
                          <span className="discount-badge">
                            -{Math.round((1 - product.discountPrice / product.price) * 100)}%
                          </span>
                        )}
                      </div>
                      <div className="product-info">
                        <h3>{product.name}</h3>
                        {product.fishType && (
                          <p className="product-type">{product.fishType}</p>
                        )}
                        <div className="price">
                          {product.discountPrice ? (
                            <>
                              <span className="old-price">{product.price} ₽</span>
                              <span className="new-price">{product.discountPrice} ₽</span>
                            </>
                          ) : (
                            <span>{product.price} ₽</span>
                          )}
                        </div>
                        {product.stockQuantity > 0 && (
                          <p className="stock-info">В наличии: {product.stockQuantity} шт.</p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>

                {productsData.totalCount > 20 && (
                  <div className="pagination">
                    <button
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Назад
                    </button>
                    <span>Страница {page} из {Math.ceil(productsData.totalCount / 20)}</span>
                    <button
                      disabled={page >= Math.ceil(productsData.totalCount / 20)}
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
                <p>Попробуйте изменить параметры поиска или фильтры</p>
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


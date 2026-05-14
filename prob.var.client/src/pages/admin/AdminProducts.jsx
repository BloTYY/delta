import { useEffect, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getProductsForAdmin,
  updateProductAdmin,
  hideOutOfStockProducts,
  createProductAdmin,
} from '../../services/firebase/products';
import './AdminProducts.css';

const INITIAL_NEW_PRODUCT = {
  name: '',
  description: '',
  category: '',
  fishType: '',
  price: '',
  discountPrice: '',
  stockQuantity: '0',
  isAvailable: true,
};

const CARD_IMAGE_SIZE = 720;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_EMBEDDED_IMAGE_BYTES = 380 * 1024;
const SUPPORTED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const normalizeText = (value) => value.trim().replace(/\s+/g, ' ');
const getFriendlyUploadError = (error) => {
  const message = String(error?.message || '').toLowerCase();
  if (message.includes('слишком большое')) {
    return error.message;
  }
  return error?.message || 'Не удалось сохранить изображение';
};

const readFileAsImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Не удалось прочитать изображение'));
      image.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.readAsDataURL(file);
  });

async function normalizeProductImage(file) {
  const image = await readFileAsImage(file);
  const side = Math.min(image.width, image.height);
  const sx = Math.floor((image.width - side) / 2);
  const sy = Math.floor((image.height - side) / 2);

  const canvas = document.createElement('canvas');
  canvas.width = CARD_IMAGE_SIZE;
  canvas.height = CARD_IMAGE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Не удалось подготовить изображение');
  ctx.drawImage(image, sx, sy, side, side, 0, 0, CARD_IMAGE_SIZE, CARD_IMAGE_SIZE);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => {
      if (!result) {
        reject(new Error('Не удалось подготовить изображение'));
        return;
      }
      resolve(result);
    }, 'image/jpeg', 0.9);
  });
  return blob;
}

const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Не удалось подготовить изображение'));
    reader.readAsDataURL(blob);
  });

export default function AdminProducts() {
  const [search, setSearch] = useState('');
  const [createError, setCreateError] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState(INITIAL_NEW_PRODUCT);
  const queryClient = useQueryClient();
  const { data: products, isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: getProductsForAdmin,
  });

  useEffect(() => () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
  }, [imagePreviewUrl]);

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }) => updateProductAdmin(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
  });

  const hideOutOfStockMutation = useMutation({
    mutationFn: hideOutOfStockProducts,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      if (result?.count > 0) {
        alert(`Скрыто товаров: ${result.count}`);
      } else {
        alert('Нет товаров не в наличии для скрытия');
      }
    },
  });

  const createMutation = useMutation({
    mutationFn: createProductAdmin,
    onError: (error) => {
      setCreateError(error?.message || 'Не удалось создать товар');
    },
  });

  const updateNewProductField = (field, value) => {
    setNewProduct((prev) => ({ ...prev, [field]: value }));
  };

  const setSelectedImage = (file) => {
    if (!file) return;
    if (!SUPPORTED_IMAGE_MIME_TYPES.has(file.type)) {
      setCreateError('Поддерживаются только JPG, PNG и WEBP');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setCreateError('Размер изображения не должен превышать 10 МБ');
      return;
    }
    setCreateError('');
    setImageFile(file);
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    const localUrl = URL.createObjectURL(file);
    setImagePreviewUrl(localUrl);
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setCreateError('');

    const name = normalizeText(newProduct.name);
    const description = normalizeText(newProduct.description);
    const category = normalizeText(newProduct.category);
    const fishType = normalizeText(newProduct.fishType);
    const price = Number.parseFloat(newProduct.price);
    const hasDiscount = newProduct.discountPrice.trim() !== '';
    const discountPrice = hasDiscount ? Number.parseFloat(newProduct.discountPrice) : null;
    const stockQuantity = Number.parseInt(newProduct.stockQuantity, 10);

    if (!name || name.length < 2) {
      setCreateError('Название должно содержать минимум 2 символа');
      return;
    }
    if (!description || description.length < 10) {
      setCreateError('Описание должно содержать минимум 10 символов');
      return;
    }
    if (!category || category.length < 2) {
      setCreateError('Категория должна содержать минимум 2 символа');
      return;
    }
    if (!fishType || fishType.length < 2) {
      setCreateError('Тип рыбы должен содержать минимум 2 символа');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setCreateError('Цена должна быть больше 0');
      return;
    }
    if (hasDiscount && (!Number.isFinite(discountPrice) || discountPrice <= 0)) {
      setCreateError('Цена со скидкой должна быть больше 0');
      return;
    }
    if (hasDiscount && discountPrice >= price) {
      setCreateError('Цена со скидкой должна быть меньше обычной цены');
      return;
    }
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      setCreateError('Количество на складе должно быть 0 или больше');
      return;
    }
    if (!imageFile) {
      setCreateError('Добавьте изображение товара');
      return;
    }

    try {
      setIsCreatingProduct(true);
      const preparedImage = await normalizeProductImage(imageFile);
      if (preparedImage.size > MAX_EMBEDDED_IMAGE_BYTES) {
        throw new Error('Изображение слишком большое после обработки. Выберите более простое фото.');
      }
      const imageUrl = await blobToDataUrl(preparedImage);

      await createMutation.mutateAsync({
        name,
        description,
        category,
        fishType,
        imageUrl,
        price: Math.round(price * 100) / 100,
        discountPrice: hasDiscount ? Math.round(discountPrice * 100) / 100 : null,
        stockQuantity,
        isAvailable: newProduct.isAvailable,
      });
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      setNewProduct(INITIAL_NEW_PRODUCT);
      setImageFile(null);
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
      setImagePreviewUrl('');
      setCreateError('');
      alert('Карточка товара добавлена');
    } catch (error) {
      setCreateError(getFriendlyUploadError(error));
    } finally {
      setIsCreatingProduct(false);
    }
  };

  const toggleAvailable = (product) => {
    updateMutation.mutate({
      id: product.id,
      updates: { isAvailable: !product.isAvailable },
    });
  };

  const setStock = (product, value) => {
    const num = parseInt(value, 10);
    if (isNaN(num) || num < 0) return;
    updateMutation.mutate({
      id: product.id,
      updates: { stockQuantity: num },
    });
  };

  const filteredProducts = useMemo(() => {
    const queryText = search.trim().toLowerCase();
    if (!queryText) return products;
    return products?.filter((p) => (p.name || '').toLowerCase().includes(queryText));
  }, [products, search]);

  if (isLoading) return <div className="container admin-loading">Загрузка товаров…</div>;

  return (
    <div className="container">
      <div className="admin-header">
        <h1>Карточки товаров</h1>
        <p className="admin-hint">
          Добавление новых товаров, управление отображением в каталоге и остатками на складе.
        </p>
        <form className="admin-create-product" onSubmit={handleCreateProduct}>
          <h2>Добавить товар</h2>
          {createError && <p className="admin-create-product__error">{createError}</p>}
          <div className="admin-create-product__grid">
            <input
              type="text"
              placeholder="Название товара"
              value={newProduct.name}
              onChange={(e) => updateNewProductField('name', e.target.value.slice(0, 120))}
              required
            />
            <input
              type="text"
              placeholder="Категория"
              value={newProduct.category}
              onChange={(e) => updateNewProductField('category', e.target.value.slice(0, 60))}
              required
            />
            <input
              type="text"
              placeholder="Тип рыбы"
              value={newProduct.fishType}
              onChange={(e) => updateNewProductField('fishType', e.target.value.slice(0, 60))}
              required
            />
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Цена, ₽"
              value={newProduct.price}
              onChange={(e) => updateNewProductField('price', e.target.value)}
              inputMode="decimal"
              required
            />
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Цена со скидкой, ₽ (необязательно)"
              value={newProduct.discountPrice}
              onChange={(e) => updateNewProductField('discountPrice', e.target.value)}
              inputMode="decimal"
            />
            <input
              type="number"
              min="0"
              step="1"
              placeholder="Остаток на складе, шт."
              value={newProduct.stockQuantity}
              onChange={(e) => updateNewProductField('stockQuantity', e.target.value)}
              inputMode="numeric"
              required
            />
            <label className="admin-create-product__checkbox">
              <input
                type="checkbox"
                checked={newProduct.isAvailable}
                onChange={(e) => updateNewProductField('isAvailable', e.target.checked)}
              />
              <span>Сразу показывать в каталоге</span>
            </label>
          </div>
          <div
            className={`admin-image-dropzone ${isDragOver ? 'admin-image-dropzone--over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragOver(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              const file = e.dataTransfer.files?.[0];
              setSelectedImage(file);
            }}
          >
            <p>Перетащите изображение сюда или выберите файл</p>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setSelectedImage(e.target.files?.[0])}
              disabled={isCreatingProduct}
            />
            <small>Поддерживаемые форматы: JPG, PNG, WEBP. Размер до 10 МБ. На выходе: JPG 720x720 (хранится в карточке товара).</small>
          </div>
          {imagePreviewUrl && (
            <div className="admin-image-preview-wrap">
              <div className="admin-image-preview">
                <img src={imagePreviewUrl} alt="Предпросмотр" />
              </div>
              <button
                type="button"
                className="admin-image-preview__clear"
                onClick={() => {
                  if (imagePreviewUrl) {
                    URL.revokeObjectURL(imagePreviewUrl);
                  }
                  setImagePreviewUrl('');
                  setImageFile(null);
                }}
                disabled={isCreatingProduct}
              >
                Удалить изображение
              </button>
            </div>
          )}
          <textarea
            placeholder="Описание товара"
            value={newProduct.description}
            onChange={(e) => updateNewProductField('description', e.target.value.slice(0, 2000))}
            rows={3}
            required
          />
          <button type="submit" className="admin-create-product__submit" disabled={isCreatingProduct}>
            {isCreatingProduct ? 'Добавление…' : 'Добавить карточку'}
          </button>
        </form>
        <input
          type="text"
          placeholder="Поиск по названию..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="admin-products-search"
        />
        <button
          type="button"
          className="admin-hide-outofstock-btn"
          onClick={() => {
            if (window.confirm('Скрыть все товары, которых нет в наличии?')) {
              hideOutOfStockMutation.mutate();
            }
          }}
          disabled={hideOutOfStockMutation.isPending}
        >
          {hideOutOfStockMutation.isPending ? 'Скрытие…' : 'Скрыть всё не в наличии'}
        </button>
      </div>

      <div className="admin-products-grid">
        {filteredProducts?.map((product) => (
          <div
            key={product.id}
            className={`admin-product-card ${!product.isAvailable ? 'admin-product-card--hidden' : ''}`}
          >
            <div className="admin-product-card__image">
              {(product.stockQuantity ?? 0) <= 0 ? (
                <div className="outofstock-placeholder">
                  <span className="outofstock-placeholder__dash">−</span>
                </div>
              ) : product.imageUrl ? (
                <img src={product.imageUrl} alt="" />
              ) : (
                <span className="admin-product-card__no-image">Нет фото</span>
              )}
              {!product.isAvailable && (
                <span className="admin-product-card__badge">Скрыт</span>
              )}
            </div>
            <div className="admin-product-card__body">
              <h3 className="admin-product-card__name">{product.name}</h3>
              <div className="admin-product-card__prices">
                <label className="admin-product-card__price-row">
                  <span>Цена, ₽:</span>
                  <input
                    key={`price-${product.id}-${product.price ?? 0}`}
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={product.price ?? 0}
                    onBlur={(e) => {
                      const v = parseFloat(e.target.value);
                      if (isNaN(v) || v < 0) return;
                      const current = Number(product.price) || 0;
                      if (Math.abs(v - current) < 0.01) return;
                      updateMutation.mutate({ id: product.id, updates: { price: Math.round(v * 100) / 100 } });
                    }}
                    disabled={updateMutation.isPending}
                  />
                </label>
                <label className="admin-product-card__price-row">
                  <span>Скидка, ₽:</span>
                  <input
                    key={`discount-${product.id}-${product.discountPrice ?? ''}`}
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Нет"
                    defaultValue={product.discountPrice ?? ''}
                    onBlur={(e) => {
                      const raw = e.target.value.trim();
                      const v = raw === '' ? null : parseFloat(raw);
                      if (v !== null && (isNaN(v) || v < 0)) return;
                      const current = product.discountPrice ?? null;
                      if (v === current) return;
                      const price = Number(product.price) || 0;
                      if (v !== null && v >= price) return;
                      updateMutation.mutate({ id: product.id, updates: { discountPrice: v === null ? null : Math.round(v * 100) / 100 } });
                    }}
                    disabled={updateMutation.isPending}
                  />
                </label>
              </div>
              <div className="admin-product-card__controls">
                <label className="admin-product-card__toggle">
                  <input
                    type="checkbox"
                    checked={!!product.isAvailable}
                    onChange={() => toggleAvailable(product)}
                    disabled={updateMutation.isPending}
                  />
                  <span>Показывать в каталоге</span>
                </label>
                <label className="admin-product-card__stock">
                  <span>Наличие, шт.:</span>
                  <input
                    key={`stock-${product.id}-${product.stockQuantity ?? 0}`}
                    type="number"
                    min="0"
                    defaultValue={product.stockQuantity ?? 0}
                    onBlur={(e) => {
                      const v = parseInt(e.target.value, 10);
                      if (isNaN(v) || v < 0) return;
                      if (v === (product.stockQuantity ?? 0)) return;
                      setStock(product, v);
                    }}
                    disabled={updateMutation.isPending}
                  />
                </label>
              </div>
            </div>
          </div>
        ))}
      </div>
      {(!products || products.length === 0) && (
        <p className="admin-empty">Товаров пока нет</p>
      )}
      {products?.length > 0 && (!filteredProducts || filteredProducts.length === 0) && (
        <p className="admin-empty">Ничего не найдено по запросу</p>
      )}
    </div>
  );
}

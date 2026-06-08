import { db } from '../../firebase';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';

const toProduct = (id, data) => {
  if (!data) return null;
  return {
    id,
    ...data,
    createdAt: data.createdAt?.toDate?.()?.toISOString?.(),
    updatedAt: data.updatedAt?.toDate?.()?.toISOString?.(),
  };
};

const normalizeText = (value) => String(value ?? '').trim().replace(/\s+/g, ' ');
const MAX_PRICE = 999999;

export async function getProducts({ category, fishType, search, page = 1, pageSize = 12 } = {}) {
  let q = query(
    collection(db, 'products'),
    where('isAvailable', '==', true)
  );
  if (category) q = query(q, where('category', '==', category));
  if (fishType) q = query(q, where('fishType', '==', fishType));
  q = query(q, orderBy('createdAt', 'desc'), limit(pageSize * page));
  const snap = await getDocs(q);
  let list = [];
  snap.forEach((d) => {
    const item = toProduct(d.id, d.data());
    if (item && (!search || item.name?.toLowerCase().includes(search?.toLowerCase()))) {
      list.push(item);
    }
  });
  if (search) {
    list = list.filter((p) =>
      p.name?.toLowerCase().includes(search?.toLowerCase())
    );
  }
  // Сначала товары в наличии, затем те, у которых нет остатка
  list.sort((a, b) => {
    const aInStock = (a.stockQuantity ?? 0) > 0;
    const bInStock = (b.stockQuantity ?? 0) > 0;
    if (aInStock !== bInStock) {
      return aInStock ? -1 : 1;
    }
    const aTime = a.createdAt ? Date.parse(a.createdAt) || 0 : 0;
    const bTime = b.createdAt ? Date.parse(b.createdAt) || 0 : 0;
    return bTime - aTime;
  });
  const totalCount = list.length;
  const start = (page - 1) * pageSize;
  const products = list.slice(start, start + pageSize);
  return { products, totalCount };
}

export async function getProductById(id) {
  const d = await getDoc(doc(db, 'products', id));
  if (!d.exists()) return null;
  return toProduct(d.id, d.data());
}

export async function getCategories() {
  const snap = await getDocs(query(collection(db, 'products'), limit(100)));
  const set = new Set();
  snap.forEach((d) => {
    const cat = d.data().category;
    if (cat) set.add(cat);
  });
  return Array.from(set).sort();
}

export async function getFishTypes() {
  const snap = await getDocs(query(collection(db, 'products'), limit(100)));
  const set = new Set();
  snap.forEach((d) => {
    const ft = d.data().fishType;
    if (ft) set.add(ft);
  });
  return Array.from(set).sort();
}

export async function getFishTypesByCategory(category) {
  if (!category) return [];
  const snap = await getDocs(query(collection(db, 'products'), where('category', '==', category)));
  const set = new Set();
  snap.forEach((d) => {
    const ft = d.data().fishType;
    if (ft) set.add(ft);
  });
  return Array.from(set).sort();
}

export async function getCategoriesByFishType(fishType) {
  if (!fishType) return [];
  const snap = await getDocs(query(collection(db, 'products'), where('fishType', '==', fishType)));
  const set = new Set();
  snap.forEach((d) => {
    const cat = d.data().category;
    if (cat) set.add(cat);
  });
  return Array.from(set).sort();
}

/** Все товары для админки (включая скрытые) */
export async function getProductsForAdmin() {
  const snap = await getDocs(query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(100)));
  const list = snap.docs.map((d) => toProduct(d.id, d.data()));
  list.sort((a, b) => {
    const at = a.createdAt ? Date.parse(a.createdAt) || 0 : 0;
    const bt = b.createdAt ? Date.parse(b.createdAt) || 0 : 0;
    return bt - at;
  });
  return list;
}

/** Обновить товар (для админа) */
export async function updateProductAdmin(productId, updates) {
  const ref = doc(db, 'products', productId);
  const payload = { ...updates };

  if (updates.price !== undefined) {
    const price = Number(updates.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new Error('Цена должна быть неотрицательным числом');
    }
    if (price > MAX_PRICE) {
      throw new Error(`Цена не может превышать ${MAX_PRICE.toLocaleString('ru-RU')} ₽`);
    }
    payload.price = Math.round(price * 100) / 100;
  }

  if (updates.discountPrice !== undefined) {
    const discountPrice = updates.discountPrice === null ? null : Number(updates.discountPrice);
    if (discountPrice !== null && (!Number.isFinite(discountPrice) || discountPrice < 0)) {
      throw new Error('Цена со скидкой должна быть неотрицательным числом');
    }
    if (discountPrice !== null && discountPrice > MAX_PRICE) {
      throw new Error(`Цена со скидкой не может превышать ${MAX_PRICE.toLocaleString('ru-RU')} ₽`);
    }
    // Проверим, что скидка не больше основной цены
    if (discountPrice !== null) {
      const currentSnap = await getDoc(ref);
      const currentPrice = currentSnap.exists()
        ? (updates.price !== undefined ? payload.price : Number(currentSnap.data().price))
        : (updates.price !== undefined ? payload.price : 0);
      if (discountPrice >= currentPrice) {
        throw new Error('Цена со скидкой должна быть меньше обычной цены');
      }
    }
    payload.discountPrice = discountPrice === null ? null : Math.round(discountPrice * 100) / 100;
  }

  if (updates.stockQuantity !== undefined) {
    const stock = Number.parseInt(updates.stockQuantity, 10);
    if (!Number.isInteger(stock) || stock < 0) {
      throw new Error('Остаток должен быть целым неотрицательным числом');
    }
    payload.stockQuantity = stock;
  }

  payload.updatedAt = serverTimestamp();
  await updateDoc(ref, payload);
}

/** Создать товар (для админа) */
export async function createProductAdmin(productData) {
  const name = normalizeText(productData.name);
  const description = normalizeText(productData.description);
  const category = normalizeText(productData.category);
  const fishType = normalizeText(productData.fishType);
  const imageUrl = normalizeText(productData.imageUrl);
  const price = Number(productData.price);
  const discountPrice = productData.discountPrice == null ? null : Number(productData.discountPrice);
  const stockQuantity = Number.parseInt(productData.stockQuantity, 10);

  if (!name || name.length < 2) throw new Error('Некорректное название товара');
  if (!description || description.length < 10) throw new Error('Некорректное описание товара');
  if (!category || category.length < 2) throw new Error('Некорректная категория');
  if (!fishType || fishType.length < 2) throw new Error('Некорректный тип рыбы');
  const isHttpsUrl = /^https:\/\/.+/i.test(imageUrl);
  const isDataImage = /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(imageUrl);
  if (!imageUrl || (!isHttpsUrl && !isDataImage)) throw new Error('Некорректное изображение товара');
  if (!Number.isFinite(price) || price <= 0) throw new Error('Некорректная цена');
  if (price > MAX_PRICE) throw new Error(`Цена не может превышать ${MAX_PRICE.toLocaleString('ru-RU')} ₽`);
  if (discountPrice != null && (!Number.isFinite(discountPrice) || discountPrice <= 0 || discountPrice >= price)) {
    throw new Error('Некорректная цена со скидкой');
  }
  if (discountPrice != null && discountPrice > MAX_PRICE) {
    throw new Error(`Цена со скидкой не может превышать ${MAX_PRICE.toLocaleString('ru-RU')} ₽`);
  }
  if (!Number.isInteger(stockQuantity) || stockQuantity < 0) throw new Error('Некорректный остаток');

  const now = serverTimestamp();
  const payload = {
    name,
    description,
    category,
    fishType,
    imageUrl,
    price: Math.round(price * 100) / 100,
    discountPrice: discountPrice == null ? null : Math.round(discountPrice * 100) / 100,
    stockQuantity,
    isAvailable: productData.isAvailable !== false,
    createdAt: now,
    updatedAt: now,
  };
  const ref = await addDoc(collection(db, 'products'), payload);
  return ref.id;
}

/** Скрыть все товары не в наличии (для админа) */
export async function hideOutOfStockProducts() {
  const snap = await getDocs(collection(db, 'products'));
  const toHide = snap.docs.filter(
    (d) => (d.data().stockQuantity ?? 0) <= 0 && d.data().isAvailable !== false
  );
  if (toHide.length === 0) return { count: 0 };
  const batch = writeBatch(db);
  const ts = serverTimestamp();
  toHide.forEach((d) => {
    batch.update(doc(db, 'products', d.id), { isAvailable: false, updatedAt: ts });
  });
  await batch.commit();
  return { count: toHide.length };
}

/** Удалить товар (для админа) */
export async function deleteProductAdmin(productId) {
  if (!productId) throw new Error('Не указан ID товара');
  await deleteDoc(doc(db, 'products', productId));
}

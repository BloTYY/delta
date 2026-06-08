import { db } from '../../firebase';
import {
  collection,
  getCountFromServer,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';


const ts = (v) => (v?.toDate?.()?.toISOString?.() ?? v);

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Расширенная статистика для админ-панели.
 */
export async function getAdminStats() {
  const [
    productsSnap,
    ordersSnap,
    promotionsSnap,
    blogSnap,
    ugcSnap,
    ordersDocs,
  ] = await Promise.all([
    getCountFromServer(collection(db, 'products')),
    getCountFromServer(collection(db, 'orders')),
    getCountFromServer(collection(db, 'promotions')),
    getCountFromServer(collection(db, 'blogPosts')),
    getCountFromServer(collection(db, 'ugcPosts')),
    getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(30))),
  ]);

  const ordersCount = ordersSnap.data().count;
  let totalRevenue = 0;
  const productSales = new Map();

  // Выручка по выборке заказов
  for (const d of ordersDocs.docs) {
    totalRevenue += d.data().totalAmount ?? 0;
  }

  // Топ товаров — только из 10 последних заказов
  const topOrderDocs = ordersDocs.docs.slice(0, 10);
  for (const orderDoc of topOrderDocs) {
    try {
      const itemsSnap = await getDocs(collection(db, 'orders', orderDoc.id, 'items'));
      itemsSnap.docs.forEach((itemDoc) => {
        const item = itemDoc.data();
        const pid = item.productId || 'unknown';
        const name = item.productName || 'Без названия';
        const qty = item.quantity || 0;
        const rev = item.totalPrice || 0;
        const prev = productSales.get(pid) || { name, quantity: 0, revenue: 0 };
        productSales.set(pid, {
          name,
          quantity: prev.quantity + qty,
          revenue: prev.revenue + rev,
        });
      });
    } catch (_) {
      // Пропустить, если нет доступа к items
    }
  }

  const topProducts = Array.from(productSales.entries())
    .map(([id, v]) => ({ id, ...v }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);

  const averageOrderValue = ordersCount > 0 ? totalRevenue / ordersCount : 0;

  return {
    sales: {
      totalRevenue,
      totalOrders: ordersCount,
      averageOrderValue,
      formatMoney: (n) => (n ?? 0).toLocaleString('ru-RU', { minimumFractionDigits: 2 }) + ' ₽',
    },
    productsCount: productsSnap.data().count,
    counts: {
      promotions: promotionsSnap.data().count,
      blogPosts: blogSnap.data().count,
      ugcPosts: ugcSnap.data().count,
    },
    topProducts,
  };
}

/** Данные таблицы для админ-панели */
export async function getTableData(collectionName) {
  const col = collection(db, collectionName);
  let q = col;
  if (collectionName === 'orders') {
    q = query(col, orderBy('createdAt', 'desc'), limit(100));
  } else if (collectionName === 'products') {
    q = query(col, orderBy('createdAt', 'desc'), limit(200));
  } else {
    q = query(col, limit(100));
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      _createdAt: data.createdAt ? ts(data.createdAt) : null,
      _updatedAt: data.updatedAt ? ts(data.updatedAt) : null,
    };
  });
}

const VALID_ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const VALID_USER_ROLES = ['user', 'admin'];

export async function updateOrderAdmin(orderId, updates) {
  if (updates.status && !VALID_ORDER_STATUSES.includes(updates.status)) {
    throw new Error('Некорректный статус заказа');
  }
  const payload = { ...updates, updatedAt: serverTimestamp() };
  await updateDoc(doc(db, 'orders', orderId), payload);

  if (updates.status === 'Delivered') {
    // Геймификация отключена
  }
}

export async function updateUserAdmin(uid, updates) {
  if (updates.role && !VALID_USER_ROLES.includes(updates.role)) {
    throw new Error('Некорректная роль пользователя');
  }
  await updateDoc(doc(db, 'users', uid), {
    ...updates,
    lastLoginAt: serverTimestamp(),
  });
}

export async function updatePromotionAdmin(id, updates) {
  await updateDoc(doc(db, 'promotions', id), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deletePromotionAdmin(id) {
  await deleteDoc(doc(db, 'promotions', id));
}

/**
 * Расчет отчета за произвольный период.
 */
export async function calculateReportForPeriod(startDate, endDate) {
  const startTs = Timestamp.fromDate(startDate);
  const endTs = Timestamp.fromDate(endDate);

  const q = query(
    collection(db, 'orders'),
    where('createdAt', '>=', startTs),
    where('createdAt', '<=', endTs),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);

  let totalRevenue = 0;
  let totalOrders = 0;
  const productSales = new Map();

  for (const d of snap.docs) {
    const data = d.data();
    totalRevenue += data.totalAmount ?? 0;
    totalOrders++;

    try {
      const itemsSnap = await getDocs(collection(db, 'orders', d.id, 'items'));
      itemsSnap.docs.forEach((itemDoc) => {
        const item = itemDoc.data();
        const pid = item.productId || 'unknown';
        const name = item.productName || 'Без названия';
        const qty = item.quantity || 0;
        const rev = item.totalPrice || 0;
        const prev = productSales.get(pid) || { name, quantity: 0, revenue: 0 };
        productSales.set(pid, {
          name,
          quantity: prev.quantity + qty,
          revenue: prev.revenue + rev,
        });
      });
    } catch (_) {
      // Пропустить, если нет доступа к items
    }
  }

  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return {
    totalRevenue,
    totalOrders,
    averageOrderValue,
    topProducts: Array.from(productSales.entries())
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10),
  };
}

/**
 * Расчет отчета за текущий месяц.
 */
export async function calculateReportForMonth() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return calculateReportForPeriod(start, end);
}

/**
 * Расчет отчета за текущий год.
 */
export async function calculateReportForYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
  return calculateReportForPeriod(start, end);
}

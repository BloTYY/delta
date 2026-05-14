import { db } from '../../firebase';
import {
  collection,
  getCountFromServer,
  query,
  getDocs,
  orderBy,
  limit,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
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

function formatMoney(n) {
  return (n ?? 0).toLocaleString('ru-RU', { minimumFractionDigits: 2 }) + ' ₽';
}

/**
 * Расширенная статистика для админ-панели.
 */
export async function getAdminStats() {
  const [
    productsSnap,
    ordersSnap,
    ordersDocs,
    promotionsSnap,
    blogSnap,
    ugcSnap,
    productsDocs,
  ] = await Promise.all([
    getCountFromServer(collection(db, 'products')),
    getCountFromServer(collection(db, 'orders')),
    getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(200))),
    getCountFromServer(collection(db, 'promotions')),
    getCountFromServer(collection(db, 'blogPosts')),
    getCountFromServer(collection(db, 'ugcPosts')),
    getDocs(collection(db, 'products')),
  ]);

  const ordersCount = ordersSnap.data().count;
  let totalRevenue = 0;
  const statusCounts = { Pending: 0, Confirmed: 0, Shipped: 0, Delivered: 0, Cancelled: 0 };
  const productSales = new Map(); // productId -> { name, quantity, revenue }

  const recentOrders = [];
  for (let i = 0; i < Math.min(10, ordersDocs.docs.length); i++) {
    const d = ordersDocs.docs[i];
    const data = d.data();
    const status = data.status || 'Pending';
    statusCounts[status] = (statusCounts[status] ?? 0) + 1;
    totalRevenue += data.totalAmount ?? 0;
    recentOrders.push({
      id: d.id,
      orderNumber: data.orderNumber,
      totalAmount: data.totalAmount,
      status: data.status,
      createdAt: ts(data.createdAt),
      userId: data.userId,
    });
  }

  // Остальные заказы для статусов и выручки
  for (const d of ordersDocs.docs) {
    const data = d.data();
    const status = data.status || 'Pending';
    statusCounts[status] = (statusCounts[status] ?? 0) + 1;
    totalRevenue += data.totalAmount ?? 0;
  }

  // Топ товаров — из подколлекции items
  for (const orderDoc of ordersDocs.docs) {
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

  const categories = new Set();
  productsDocs.docs.forEach((d) => {
    const cat = d.data().category;
    if (cat) categories.add(cat);
  });

  const averageOrderValue = ordersCount > 0 ? totalRevenue / ordersCount : 0;

  return {
    sales: {
      totalRevenue,
      totalOrders: ordersCount,
      averageOrderValue,
      formatMoney,
    },
    productsCount: productsSnap.data().count,
    categoriesCount: categories.size,
    categories: Array.from(categories).sort(),
    statusCounts,
    topProducts,
    recentOrders,
    formatDate,
    counts: {
      promotions: promotionsSnap.data().count,
      blogPosts: blogSnap.data().count,
      ugcPosts: ugcSnap.data().count,
    },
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

export async function updateOrderAdmin(orderId, updates) {
  await updateDoc(doc(db, 'orders', orderId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function updateUserAdmin(uid, updates) {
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

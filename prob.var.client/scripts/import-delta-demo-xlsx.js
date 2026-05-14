/**
 * Импорт maintenance/delta-demo-database.xlsx в Firestore (firebase-admin).
 * Требуется serviceAccountKey.json в корне prob.var.client.
 *
 * Запуск: npm run seed-firestore:demo-xlsx
 */
import { readFile } from 'node:fs/promises';
import * as fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as XLSX from 'xlsx/xlsx.mjs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BATCH_LIMIT = 450;

XLSX.set_fs(fs);

function dropNulls(obj) {
  const out = { ...obj };
  Object.keys(out).forEach((k) => {
    if (out[k] === null || out[k] === undefined || out[k] === '') delete out[k];
  });
  return out;
}

function asBool(v, defaultVal = false) {
  if (v === true || v === 1 || v === '1' || String(v).toLowerCase() === 'true') return true;
  if (v === false || v === 0 || v === '0' || String(v).toLowerCase() === 'false') return false;
  if (v == null || v === '') return defaultVal;
  return defaultVal;
}

/** Дата из Excel (строка, Date или серийный номер) → Timestamp */
function asTimestamp(val) {
  if (val == null || val === '') return null;
  if (val instanceof Timestamp) return val;
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return Timestamp.fromDate(val);
  }
  if (typeof val === 'number' && Number.isFinite(val)) {
    const epoch = new Date(Math.round((val - 25569) * 86400 * 1000));
    if (!Number.isNaN(epoch.getTime())) return Timestamp.fromDate(epoch);
  }
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return null;
  return Timestamp.fromDate(d);
}

function normalizeImageUrl(raw) {
  if (raw == null || raw === '') return null;
  const s = String(raw).trim();
  if (/^https?:\/\//i.test(s)) return s;
  const fileName = s.split(/[/\\]/).pop();
  return fileName ? `/products/${fileName}` : null;
}

function sheetRows(workbook, sheetName) {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) return [];
  return XLSX.utils.sheet_to_json(sheet, { defval: null, raw: false });
}

async function upsertCollection(db, collectionName, docs) {
  if (!docs.length) return 0;
  const colRef = db.collection(collectionName);
  let batch = db.batch();
  let opCount = 0;
  let total = 0;

  for (const docItem of docs) {
    if (!docItem?.id) continue;
    const { id, ...data } = docItem;
    batch.set(colRef.doc(String(id)), dropNulls(data), { merge: true });
    opCount += 1;
    total += 1;
    if (opCount >= BATCH_LIMIT) {
      await batch.commit();
      batch = db.batch();
      opCount = 0;
    }
  }
  if (opCount > 0) await batch.commit();
  return total;
}

export async function importDeltaDemoDatabase(db, workbookPath) {
  if (!fs.existsSync(workbookPath)) {
    throw new Error(`Файл не найден: ${workbookPath}\nСгенерируйте: npm run generate-demo-excel`);
  }

  const workbook = XLSX.readFile(workbookPath, { cellDates: true });
  const nowTs = Timestamp.now();

  const read = (name) => {
    const sn = workbook.SheetNames.find((n) => n === name || n.replace(/_/g, '') === name);
    if (!sn) {
      console.warn(`Лист не найден: ${name}`);
      return [];
    }
    return sheetRows(workbook, sn);
  };

  const productsRaw = read('products');
  const products = productsRaw
    .filter((r) => r.name)
    .map((row) => {
      const id = String(row.id || '').trim();
      if (!id) return null;
      const discountPrice =
        row.discountPrice != null && row.discountPrice !== '' ? Number(row.discountPrice) : null;
      return {
        id,
        name: String(row.name),
        price: Number(row.price) || 0,
        discountPrice,
        category: row.category ?? null,
        fishType: row.fishType ?? null,
        description: row.description ?? null,
        origin: row.origin ?? null,
        stockQuantity: row.stockQuantity != null && row.stockQuantity !== '' ? Number(row.stockQuantity) : 0,
        isAvailable: asBool(row.isAvailable, true),
        isExclusive: asBool(row.isExclusive, false),
        isProductOfMonth: asBool(row.isProductOfMonth, false),
        isSuperDiscount: asBool(row.isSuperDiscount, false),
        imageUrl: normalizeImageUrl(row.imageUrl),
        createdAt: nowTs,
        updatedAt: nowTs,
      };
    })
    .filter(Boolean);

  const promotionsRaw = read('promotions');
  const promotions = promotionsRaw.map((row) => {
    const id = String(row.id || '').trim();
    if (!id) return null;
    const productId = row.productId ? String(row.productId).trim() : null;
    return {
      id,
      title: String(row.title || ''),
      description: row.description ?? '',
      type: row.type || 'SpecialOffer',
      isActive: asBool(row.isActive, true),
      startDate: asTimestamp(row.startDate),
      endDate: asTimestamp(row.endDate),
      imageUrl: normalizeImageUrl(row.imageUrl) || row.imageUrl,
      product: productId ? { id: productId } : null,
      createdAt: nowTs,
      updatedAt: nowTs,
    };
  }).filter(Boolean);

  const blogRaw = read('blogPosts');
  const blogPosts = blogRaw.map((row) => {
    const id = String(row.id || '').trim();
    if (!id) return null;
    return {
      id,
      title: String(row.title || ''),
      content: row.content ?? '',
      imageUrl: normalizeImageUrl(row.imageUrl) || row.imageUrl,
      excerpt: row.excerpt ?? '',
      category: row.category ?? '',
      isPublished: asBool(row.isPublished, true),
      publishedAt: asTimestamp(row.publishedAt) || nowTs,
      createdAt: nowTs,
      updatedAt: nowTs,
    };
  }).filter(Boolean);

  const teamMembers = read('teamMembers')
    .map((row) => {
      const id = String(row.id || '').trim();
      if (!id) return null;
      return {
        id,
        name: String(row.name || ''),
        fullName: row.fullName || row.name || '',
        position: row.position ?? '',
        bio: row.bio ?? '',
        email: row.email ?? '',
        photoUrl: normalizeImageUrl(row.photoUrl) || row.photoUrl,
        isActive: asBool(row.isActive, true),
        orderIndex: Number(row.orderIndex) || 0,
        createdAt: nowTs,
      };
    })
    .filter(Boolean);

  const certificates = read('certificates')
    .map((row) => {
      const id = String(row.id || '').trim();
      if (!id) return null;
      return {
        id,
        title: String(row.title || ''),
        description: row.description ?? '',
        issuer: row.issuer ?? '',
        documentUrl: row.documentUrl || null,
        imageUrl: normalizeImageUrl(row.imageUrl) || row.imageUrl,
        isActive: asBool(row.isActive, true),
        orderIndex: Number(row.orderIndex) || 0,
        issueDate: asTimestamp(row.issueDate),
        expiryDate: asTimestamp(row.expiryDate),
        createdAt: nowTs,
      };
    })
    .filter(Boolean);

  const careers = read('careers')
    .map((row) => {
      const id = String(row.id || '').trim();
      if (!id) return null;
      return {
        id,
        title: String(row.title || ''),
        department: row.department ?? '',
        location: row.location ?? '',
        description: row.description ?? '',
        responsibilities: row.responsibilities ?? '',
        requirements: row.requirements ?? '',
        employmentType: row.employmentType ?? '',
        salaryFrom: row.salaryFrom != null && row.salaryFrom !== '' ? Number(row.salaryFrom) : null,
        salaryTo: row.salaryTo != null && row.salaryTo !== '' ? Number(row.salaryTo) : null,
        applicationDeadline: asTimestamp(row.applicationDeadline),
        isActive: asBool(row.isActive, true),
        createdAt: nowTs,
        updatedAt: nowTs,
      };
    })
    .filter(Boolean);

  const partnerships = read('partnerships')
    .map((row) => {
      const id = String(row.id || '').trim();
      if (!id) return null;
      return {
        id,
        title: String(row.title || ''),
        type: row.type ?? '',
        description: row.description ?? '',
        benefits: row.benefits ?? '',
        requirements: row.requirements ?? '',
        contactEmail: row.contactEmail ?? '',
        contactPhone: row.contactPhone ?? '',
        isActive: asBool(row.isActive, true),
        orderIndex: Number(row.orderIndex) || 0,
        createdAt: nowTs,
        updatedAt: nowTs,
      };
    })
    .filter(Boolean);

  const contests = read('contests')
    .map((row) => {
      const id = String(row.id || '').trim();
      if (!id) return null;
      return {
        id,
        title: String(row.title || ''),
        description: row.description ?? '',
        isActive: asBool(row.isActive, true),
        startDate: asTimestamp(row.startDate),
        endDate: asTimestamp(row.endDate),
        entriesCount: Number(row.entriesCount) || 0,
        prizeDescription: row.prizeDescription ?? '',
        createdAt: nowTs,
      };
    })
    .filter(Boolean);

  const achievements = read('achievements')
    .map((row) => {
      const id = String(row.id || '').trim();
      if (!id) return null;
      return {
        id,
        name: String(row.name || ''),
        description: row.description ?? '',
        points: Number(row.points) || 0,
        isActive: asBool(row.isActive, true),
        badgeImageUrl: normalizeImageUrl(row.badgeImageUrl) || row.badgeImageUrl,
      };
    })
    .filter(Boolean);

  const rewards = read('rewards')
    .map((row) => {
      const id = String(row.id || '').trim();
      if (!id) return null;
      const discountPercent =
        row.discountPercent != null && row.discountPercent !== '' ? Number(row.discountPercent) : null;
      return dropNulls({
        id,
        name: String(row.name || ''),
        description: row.description ?? '',
        discountPercent,
        pointsRequired: Number(row.pointsRequired) || 0,
        canAfford: asBool(row.canAfford, false),
        isActive: asBool(row.isActive, true),
        createdAt: nowTs,
      });
    })
    .filter(Boolean);

  const ugcPosts = read('ugcPosts')
    .map((row, idx) => {
      const id = String(row.id || '').trim();
      if (!id) return null;
      const tagsRaw = row.tags;
      let tags = [];
      if (Array.isArray(tagsRaw)) tags = tagsRaw;
      else if (typeof tagsRaw === 'string' && tagsRaw.trim()) {
        tags = tagsRaw.split('|').map((t) => t.trim()).filter(Boolean);
      }
      const caption = row.caption ?? '';
      const productId = row.productId ? String(row.productId).trim() : null;
      const productName = row.productName ? String(row.productName) : '';
      return {
        id,
        userId: String(row.userId || '').trim() || 'demo-user-1',
        userDisplayName: row.userDisplayName ?? '',
        imageUrl: normalizeImageUrl(row.imageUrl) || row.imageUrl,
        caption,
        tags,
        likesCount: Number(row.likesCount) || 0,
        commentsCount: Number(row.commentsCount) || 0,
        isApproved: asBool(row.isApproved, true),
        product: productId ? { id: productId, name: productName } : null,
        text: caption,
        createdAt: Timestamp.fromMillis(nowTs.toMillis() - (idx + 1) * 3600000),
      };
    })
    .filter(Boolean);

  const couriers = read('couriers')
    .map((row) => {
      const id = String(row.id || '').trim();
      if (!id) return null;
      return {
        id,
        fullName: String(row.fullName || ''),
        phone: row.phone ?? '',
        currentLocation: row.currentLocation ?? '',
        currentLatitude: row.currentLatitude != null ? Number(row.currentLatitude) : null,
        currentLongitude: row.currentLongitude != null ? Number(row.currentLongitude) : null,
        lastUpdatedAt: nowTs,
        isActive: asBool(row.isActive, true),
      };
    })
    .filter(Boolean);

  const users = read('users')
    .map((row) => {
      const id = String(row.id || '').trim();
      if (!id) return null;
      return {
        id,
        email: String(row.email || ''),
        firstName: row.firstName ?? '',
        lastName: row.lastName ?? '',
        role: row.role || 'user',
        isActive: asBool(row.isActive, true),
        createdAt: nowTs,
        lastLoginAt: nowTs,
      };
    })
    .filter(Boolean);

  const userProgressList = read('userProgress');
  const userAchievements = read('userAchievements')
    .map((row) => {
      const id = String(row.id || '').trim();
      if (!id) return null;
      return {
        id,
        userId: String(row.userId || '').trim(),
        achievementId: String(row.achievementId || '').trim(),
        unlockedAt: asTimestamp(row.unlockedAt) || nowTs,
      };
    })
    .filter(Boolean);

  const ordersRaw = read('orders');
  const orderItemsRaw = read('orderItems');
  const deliveryTrackingRaw = read('deliveryTracking');
  const deliveryEventsRaw = read('deliveryEvents');

  console.log('Импорт листов в Firestore…');
  let n = await upsertCollection(db, 'products', products);
  console.log(`  products: ${n}`);
  n = await upsertCollection(db, 'promotions', promotions);
  console.log(`  promotions: ${n}`);
  n = await upsertCollection(db, 'blogPosts', blogPosts);
  console.log(`  blogPosts: ${n}`);
  n = await upsertCollection(db, 'teamMembers', teamMembers);
  console.log(`  teamMembers: ${n}`);
  n = await upsertCollection(db, 'certificates', certificates);
  console.log(`  certificates: ${n}`);
  n = await upsertCollection(db, 'careers', careers);
  console.log(`  careers: ${n}`);
  n = await upsertCollection(db, 'partnerships', partnerships);
  console.log(`  partnerships: ${n}`);
  n = await upsertCollection(db, 'contests', contests);
  console.log(`  contests: ${n}`);
  n = await upsertCollection(db, 'achievements', achievements);
  console.log(`  achievements: ${n}`);
  n = await upsertCollection(db, 'rewards', rewards);
  console.log(`  rewards: ${n}`);
  n = await upsertCollection(db, 'ugcPosts', ugcPosts);
  console.log(`  ugcPosts: ${n}`);
  n = await upsertCollection(db, 'couriers', couriers);
  console.log(`  couriers: ${n}`);

  for (const row of users) {
    const { id, ...data } = row;
    await db.collection('users').doc(id).set(dropNulls(data), { merge: true });
  }
  console.log(`  users: ${users.length}`);

  for (const row of userProgressList) {
    const id = String(row.id || '').trim();
    if (!id) continue;
    const data = dropNulls({
      totalPoints: Number(row.totalPoints) || 0,
      currentLevel: Number(row.currentLevel) || 1,
      pointsToNextLevel: Number(row.pointsToNextLevel) || 0,
      ordersCount: Number(row.ordersCount) || 0,
      totalSpent: Number(row.totalSpent) || 0,
      lastUpdatedAt: nowTs,
    });
    await db.collection('userProgress').doc(id).set(data, { merge: true });
  }
  console.log(`  userProgress: ${userProgressList.filter((r) => r.id).length}`);

  n = await upsertCollection(db, 'userAchievements', userAchievements);
  console.log(`  userAchievements: ${n}`);

  {
    let batch = db.batch();
    let opCount = 0;
    for (const o of ordersRaw) {
      const oid = String(o.id || '').trim();
      if (!oid) continue;
      const orderRef = db.collection('orders').doc(oid);
      batch.set(
        orderRef,
        dropNulls({
          orderNumber: o.orderNumber ?? '',
          userId: String(o.userId || ''),
          totalAmount: Number(o.totalAmount) || 0,
          discountAmount: Number(o.discountAmount) || 0,
          status: o.status || 'Pending',
          paymentStatus: o.paymentStatus || 'Pending',
          paymentMethod: o.paymentMethod || 'card',
          deliveryAddress: o.deliveryAddress ?? '',
          deliveryCity: o.deliveryCity ?? '',
          deliveryPostalCode: o.deliveryPostalCode ?? '',
          deliveryLatitude: o.deliveryLatitude != null ? Number(o.deliveryLatitude) : null,
          deliveryLongitude: o.deliveryLongitude != null ? Number(o.deliveryLongitude) : null,
          trackingNumber: o.trackingNumber || null,
          createdAt: asTimestamp(o.createdAt) || nowTs,
          shippedAt: asTimestamp(o.shippedAt),
          deliveredAt: asTimestamp(o.deliveredAt),
          updatedAt: nowTs,
        }),
        { merge: true }
      );
      opCount += 1;
      if (opCount >= BATCH_LIMIT) {
        await batch.commit();
        batch = db.batch();
        opCount = 0;
      }
    }
    if (opCount > 0) await batch.commit();
    console.log(`  orders: ${ordersRaw.filter((r) => r.id).length}`);
  }

  {
    let batch = db.batch();
    let opCount = 0;
    for (const it of orderItemsRaw) {
      const orderId = String(it.orderId || '').trim();
      const itemId = String(it.id || '').trim();
      if (!orderId || !itemId) continue;
      const itemRef = db.collection('orders').doc(orderId).collection('items').doc(itemId);
      batch.set(
        itemRef,
        dropNulls({
          productId: String(it.productId || ''),
          productName: String(it.productName || ''),
          quantity: Number(it.quantity) || 0,
          unitPrice: Number(it.unitPrice) || 0,
          totalPrice: Number(it.totalPrice) || 0,
        }),
        { merge: true }
      );
      opCount += 1;
      if (opCount >= BATCH_LIMIT) {
        await batch.commit();
        batch = db.batch();
        opCount = 0;
      }
    }
    if (opCount > 0) await batch.commit();
    console.log(`  orderItems (подколлекция): ${orderItemsRaw.length}`);
  }

  for (const t of deliveryTrackingRaw) {
    const orderId = String(t.orderId || '').trim();
    if (!orderId) continue;
    const trackingRef = db.collection('deliveryTracking').doc(orderId);
    await trackingRef.set(
      dropNulls({
        orderId,
        trackingNumber: t.trackingNumber || null,
        currentLocation: t.currentLocation ?? null,
        courierId: t.courierId || null,
        estimatedDeliveryDate: asTimestamp(t.estimatedDeliveryDate),
        lastUpdatedAt: asTimestamp(t.lastUpdatedAt) || nowTs,
        updatedAt: nowTs,
      }),
      { merge: true }
    );
  }
  console.log(`  deliveryTracking: ${deliveryTrackingRaw.filter((r) => r.orderId).length}`);

  {
    let batch = db.batch();
    let opCount = 0;
    for (const ev of deliveryEventsRaw) {
      const orderId = String(ev.orderId || '').trim();
      const eid = String(ev.id || '').trim();
      if (!orderId || !eid) continue;
      const evRef = db.collection('deliveryTracking').doc(orderId).collection('events').doc(eid);
      batch.set(
        evRef,
        dropNulls({
          eventType: ev.eventType ?? '',
          eventDescription: ev.eventDescription ?? ev.comment ?? '',
          location: ev.location ?? '',
          comment: ev.comment ?? '',
          eventDate: asTimestamp(ev.eventDate) || nowTs,
        }),
        { merge: true }
      );
      opCount += 1;
      if (opCount >= BATCH_LIMIT) {
        await batch.commit();
        batch = db.batch();
        opCount = 0;
      }
    }
    if (opCount > 0) await batch.commit();
    console.log(`  deliveryEvents: ${deliveryEventsRaw.length}`);
  }

  const demoCommentAuthors = [
    { uid: 'comment-user-1', display: 'Кира' },
    { uid: 'comment-user-2', display: 'Илья' },
    { uid: 'comment-user-3', display: 'Ольга' },
    { uid: 'comment-user-4', display: 'Артём' },
  ];
  {
    let batch = db.batch();
    let opCount = 0;
    for (let postIndex = 0; postIndex < ugcPosts.length; postIndex++) {
      const post = ugcPosts[postIndex];
      for (let i = 0; i < 2; i++) {
        const author = demoCommentAuthors[(postIndex + i) % demoCommentAuthors.length];
        const commentId = `import-c-${post.id}-${i + 1}`;
        const commentRef = db.collection('ugcPosts').doc(post.id).collection('comments').doc(commentId);
        const text =
          i === 0
            ? 'Выглядит очень аппетитно — попробую обязательно!'
            : 'Отличная идея, спасибо за вдохновение!';
        batch.set(
          commentRef,
          dropNulls({
            userId: author.uid,
            userDisplayName: author.display,
            text,
            createdAt: Timestamp.fromMillis(nowTs.toMillis() - (postIndex * 2 + i + 1) * 7200000),
          }),
          { merge: true }
        );
        opCount += 1;
        if (opCount >= BATCH_LIMIT) {
          await batch.commit();
          batch = db.batch();
          opCount = 0;
        }
      }
    }
    if (opCount > 0) await batch.commit();
    console.log('  ugcPosts/comments: готово');
  }

  return {
    products: products.length,
    promotions: promotions.length,
    blogPosts: blogPosts.length,
  };
}

async function main() {
  const projectRoot = path.join(__dirname, '..');
  const workbookPath = path.join(projectRoot, 'maintenance', 'delta-demo-database.xlsx');
  const serviceAccountPath = path.join(projectRoot, 'serviceAccountKey.json');

  const serviceAccountRaw = await readFile(serviceAccountPath, 'utf8');
  const serviceAccount = JSON.parse(serviceAccountRaw);

  initializeApp({ credential: cert(serviceAccount) });
  const db = getFirestore();

  await importDeltaDemoDatabase(db, workbookPath);
  console.log('\nГотово: данные из delta-demo-database.xlsx загружены в Firestore.');
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

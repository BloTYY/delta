import { readFile } from 'node:fs/promises';
import * as fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as XLSX from 'xlsx/xlsx.mjs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

/* global process */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BATCH_LIMIT = 450; // меньше 500, чтобы не упереться в лимит Firestore
const uidDemoUser = 'demo-user-1';
const encodeImageText = (text) => encodeURIComponent(String(text || '').slice(0, 30));

function img(text) {
  // Плейсхолдер: чтобы карточки/галереи не были пустыми
  return `https://placehold.co/600x450/png?text=${encodeImageText(text)}`;
}

function daysFromNow(days) {
  const ms = days * 24 * 60 * 60 * 1000;
  return Timestamp.fromDate(new Date(Date.now() + ms));
}

function isoNowTs() {
  return Timestamp.now();
}

function dropNulls(obj) {
  const out = { ...obj };
  Object.keys(out).forEach((k) => {
    if (out[k] === null) delete out[k];
  });
  return out;
}

async function upsertCollection(db, collectionName, docs) {
  if (!Array.isArray(docs) || docs.length === 0) return 0;

  const colRef = db.collection(collectionName);
  let batch = db.batch();
  let opCount = 0;
  let total = 0;

  for (const docItem of docs) {
    if (!docItem?.id) {
      console.warn(`Пропускаю документ без id для коллекции ${collectionName}:`, docItem);
      continue;
    }

    const { id, ...data } = docItem;
    batch.set(colRef.doc(String(id)), data, { merge: true });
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

async function seedProductsFromExcel(db) {
  const projectRoot = path.join(__dirname, '..');

  // Excel теперь лежит в public/products/products.xlsx
  const workbookPath = path.join(projectRoot, 'public', 'products', 'products.xlsx');
  if (!fs.existsSync(workbookPath)) {
    console.log(`Файл продуктов не найден: ${workbookPath}`);
    return 0;
  }

  // Настраиваем xlsx на использование node:fs и читаем файл
  XLSX.set_fs(fs);
  const workbook = XLSX.readFile(workbookPath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: null });

  if (!rows.length) {
    console.log('Лист products.xlsx пустой — импортировать нечего.');
    return 0;
  }

  console.log(`Найдено строк в Excel: ${rows.length}`);
  const nowTs = isoNowTs();

  let count = 0;
  let batch = db.batch();
  let opCount = 0;
  const productsCol = db.collection('products');

  for (const row of rows) {
    const {
      id,
      name,
      price,
      discountPrice,
      category,
      fishType,
      description,
      origin,
      stockQuantity,
      isAvailable,
      isExclusive,
      imageUrl,
    } = row;

    if (!name) {
      console.warn('Пропускаю строку без name:', row);
      continue;
    }

    const docRef = id ? productsCol.doc(String(id)) : productsCol.doc();

    // исходное значение из Excel может быть видом 'prob.var.client\\products\\29.jpg' —
    // берём только имя файла и собираем корректный URL для фронта
    const rawImage = imageUrl;
    const fileName = rawImage ? String(rawImage).split(/[/\\]/).pop() : null;

    const data = dropNulls({
      name: String(name),
      price: Number(price) || 0,
      discountPrice: discountPrice != null && discountPrice !== '' ? Number(discountPrice) : null,
      isAvailable:
        isAvailable === true ||
        isAvailable === 'true' ||
        isAvailable === '1' ||
        isAvailable === 1 ||
        isAvailable == null,
      category: category ?? null,
      fishType: fishType ?? null,
      description: description ?? null,
      origin: origin ?? null,
      stockQuantity:
        stockQuantity != null && stockQuantity !== '' ? Number(stockQuantity) : 0,
      imageUrl: fileName ? `/products/${fileName}` : null,
      isExclusive:
        isExclusive === true ||
        isExclusive === 'true' ||
        isExclusive === '1' ||
        isExclusive === 1,
      createdAt: nowTs,
      updatedAt: nowTs,
    });

    batch.set(docRef, data);
    count += 1;
    opCount += 1;

    if (opCount >= BATCH_LIMIT) {
      await batch.commit();
      batch = db.batch();
      opCount = 0;
    }
  }

  if (opCount > 0) await batch.commit();
  return count;
}

async function seedDemoProducts(db) {
  const nowTs = isoNowTs();

  const products = [
    {
      id: 'demo-product-1',
      name: 'Сёмга холодного копчения 500 г',
      category: 'Копченая рыба',
      fishType: 'Сёмга',
      price: 1690,
      discountPrice: 1390,
      stockQuantity: 28,
      isAvailable: true,
      isExclusive: true,
      isProductOfMonth: true,
      isSuperDiscount: true,
      description: 'Нежное филе с холодным копчением и ярким ароматом специй. Подходит к завтраку и праздничному столу.',
      origin: 'Карелия, фермерские хозяйства',
      imageUrl: img('Salmon'),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'demo-product-2',
      name: 'Форель слабосолёная 400 г',
      category: 'Соленая рыба',
      fishType: 'Форель',
      price: 1290,
      discountPrice: 1090,
      stockQuantity: 42,
      isAvailable: true,
      isExclusive: false,
      isProductOfMonth: false,
      isSuperDiscount: true,
      description: 'Сбалансированный вкус, деликатная текстура и естественная солёность — без лишнего сахара.',
      origin: 'Биоморя Северо-Запада',
      imageUrl: img('Trout'),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'demo-product-3',
      name: 'Сельдь атлантическая пряная 450 г',
      category: 'Соленая рыба',
      fishType: 'Сельдь',
      price: 890,
      discountPrice: 740,
      stockQuantity: 55,
      isAvailable: true,
      isExclusive: false,
      isProductOfMonth: false,
      isSuperDiscount: false,
      description: 'Пряная селёдка с мягкой кислинкой и насыщенным ароматом. Идеальна для закусок.',
      origin: 'Атлантика',
      imageUrl: img('Herring'),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'demo-product-4',
      name: 'Треска в сливочном маринаде 600 г',
      category: 'Морепродукты',
      fishType: 'Треска',
      price: 1490,
      discountPrice: 1190,
      stockQuantity: 18,
      isAvailable: true,
      isExclusive: false,
      isProductOfMonth: false,
      isSuperDiscount: true,
      description: 'Готовое блюдо: аккуратные кусочки трески в соусе с пряностями. Быстро и вкусно.',
      origin: 'Холодные воды Дальнего Востока',
      imageUrl: img('Cod'),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'demo-product-5',
      name: 'Судак запечённый по-домашнему 500 г',
      category: 'Морепродукты',
      fishType: 'Судак',
      price: 1190,
      discountPrice: null,
      stockQuantity: 25,
      isAvailable: true,
      isExclusive: false,
      isProductOfMonth: false,
      isSuperDiscount: false,
      description: 'Судак в домашней рецептуре: нежно, ароматно и без лишнего жирного соуса.',
      origin: 'Ладожское озеро',
      imageUrl: img('Pike-perch'),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'demo-product-6',
      name: 'Креветки тигровые варёно-мороженые 800 г',
      category: 'Морепродукты',
      fishType: 'Креветки',
      price: 2590,
      discountPrice: 2190,
      stockQuantity: 12,
      isAvailable: true,
      isExclusive: true,
      isProductOfMonth: false,
      isSuperDiscount: false,
      description: 'Крупные креветки с чистым вкусом. Подходят для салатов и пасты.',
      origin: 'Юго-Восточная Азия (фермы)',
      imageUrl: img('Shrimp'),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'demo-product-7',
      name: 'Мидии в рассоле 1 кг',
      category: 'Морепродукты',
      fishType: 'Мидии',
      price: 1890,
      discountPrice: 1590,
      stockQuantity: 20,
      isAvailable: true,
      isExclusive: false,
      isProductOfMonth: false,
      isSuperDiscount: true,
      description: 'Мидии в удобной фасовке: быстро готовятся и отлично сочетаются с соусами.',
      origin: 'Белое море',
      imageUrl: img('Mussels'),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'demo-product-8',
      name: 'Сёмга слабосолёная 450 г',
      category: 'Соленая рыба',
      fishType: 'Сёмга',
      price: 1390,
      discountPrice: null,
      stockQuantity: 0,
      isAvailable: false,
      isExclusive: false,
      isProductOfMonth: false,
      isSuperDiscount: false,
      description: 'Филе с мягкой текстурой. Временно нет в наличии.',
      origin: 'Север России',
      imageUrl: img('Salmon2'),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    // Остальные продукты для наполнения каталога
    ...Array.from({ length: 22 }).map((_, i) => {
      const n = i + 9;
      const variants = [
        ['Копченая рыба', 'Сёмга'],
        ['Копченая рыба', 'Форель'],
        ['Соленая рыба', 'Сельдь'],
        ['Соленая рыба', 'Треска'],
        ['Морепродукты', 'Креветки'],
        ['Морепродукты', 'Мидии'],
        ['Премиум', 'Сёмга'],
      ];
      const v = variants[i % variants.length];
      const category = v[0];
      const fishType = v[1];
      const base = 690 + (n % 10) * 180;
      const discount = (n % 4 === 0 ? 0.18 : n % 3 === 0 ? 0.12 : 0);
      const price = base + (fishType === 'Креветки' ? 1000 : 0) + (fishType === 'Мидии' ? 700 : 0);
      const discountPrice = discount > 0 ? Math.round(price * (1 - discount)) : null;
      const stockQuantity = (n % 7 === 0 ? 0 : 10 + (n % 12) * 3);
      const isAvailable = stockQuantity > 0;
      return {
        id: `demo-product-${n}`,
        name: `${fishType} (фирменная серия) • позиция ${n} • 400-600 г`,
        category,
        fishType,
        price,
        discountPrice,
        stockQuantity,
        isAvailable,
        isExclusive: n % 9 === 0,
        isProductOfMonth: n === 14,
        isSuperDiscount: n === 10 || n === 18 || n === 21,
        description:
          'Подготовлено с учётом требований к свежести и качеству. Храните в холодильнике и готовьте по рецепту на упаковке.',
        origin: 'Экологичные поставки и контроль качества',
        imageUrl: img(`Fish${n}`),
        createdAt: nowTs,
        updatedAt: nowTs,
      };
    }),
  ];

  const inserted = await upsertCollection(db, 'products', products);
  console.log(`Демо: добавлено/обновлено товаров в products: ${inserted}`);
  return inserted;
}

async function seedOtherCollections(db) {
  const nowTs = isoNowTs();
  const uidDemoAdmin = 'demo-admin-1';

  // Promotions (активные)
  const promotions = [
    {
      id: 'promo-1',
      title: 'Семга недели: -18%',
      description: 'Проверенная подборка вкусов — успейте до конца недели.',
      type: 'SpecialOffer',
      isActive: true,
      startDate: daysFromNow(-10),
      endDate: daysFromNow(6),
      imageUrl: img('Promo1'),
      product: { id: 'demo-product-1' },
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'promo-2',
      title: 'Форель: -15% к ужину',
      description: 'Скидка на слабосолёную форель и быстрые рецепты.',
      type: 'Seasonal',
      isActive: true,
      startDate: daysFromNow(-5),
      endDate: daysFromNow(12),
      imageUrl: img('Promo2'),
      product: { id: 'demo-product-2' },
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'promo-3',
      title: 'Мидии: -16% для пасты',
      description: 'Готовьте ресторанный вкус дома — скидка действует ограниченно.',
      type: 'Accumulative',
      isActive: true,
      startDate: daysFromNow(-12),
      endDate: daysFromNow(4),
      imageUrl: img('Promo3'),
      product: { id: 'demo-product-7' },
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'promo-4',
      title: 'Копченые наборы для компании',
      description: 'Соберите стол без лишних хлопот: копчёное + закуски.',
      type: 'SpecialOffer',
      isActive: true,
      startDate: daysFromNow(-3),
      endDate: daysFromNow(20),
      imageUrl: img('Promo4'),
      product: { id: 'demo-product-1' },
      createdAt: nowTs,
      updatedAt: nowTs,
    },
  ];

  // Blog
  const blogPosts = [
    {
      id: 'blog-1',
      title: 'Как выбрать свежую рыбу: чек-лист покупателя',
      content:
        'Свежесть начинается с запаха, блеска и плотности. В этом материале мы собрали 7 пунктов, которые помогут выбрать рыбу дома и в пути.',
      imageUrl: img('Blog1'),
      excerpt: '7 признаков свежести и как не ошибиться при покупке рыбы.',
      category: 'Советы',
      isPublished: true,
      publishedAt: daysFromNow(-18),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'blog-2',
      title: 'Сёмга: от копчения до подачи — 3 простых идеи',
      content:
        'Копчёная сёмга раскрывается в закусках и горячих блюдах. Мы покажем, как быстро приготовить «правильную» подачу и соусы.',
      imageUrl: img('Blog2'),
      excerpt: 'Готовьте вкусно без сложных рецептов: соусы, гарниры, закуски.',
      category: 'Рецепты',
      isPublished: true,
      publishedAt: daysFromNow(-12),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'blog-3',
      title: 'Соленая рыба: солим, храним, подаем',
      content:
        'Солёность зависит от времени и состава рассола. Рассказываем, как хранить продукт, чтобы он сохранял вкус и текстуру.',
      imageUrl: img('Blog3'),
      excerpt: 'Советы по хранению и подаче соленой рыбы без потери вкуса.',
      category: 'Полезно знать',
      isPublished: true,
      publishedAt: daysFromNow(-9),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'blog-4',
      title: 'Мидии и соусы: готовим ресторан дома',
      content:
        'Умные соусы превращают даже простую партию мидий в настоящее событие. Поделимся идеями соуса и гарнира.',
      imageUrl: img('Blog4'),
      excerpt: 'Сочные мидии + соус: 2 быстрых сценария на вечер.',
      category: 'Рецепты',
      isPublished: true,
      publishedAt: daysFromNow(-6),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'blog-5',
      title: 'Креветки: как выбрать и что приготовить за 20 минут',
      content:
        'Объясняем разницу между типами креветок, даём рекомендации по разморозке и покажем быстрый рецепт.',
      imageUrl: img('Blog5'),
      excerpt: 'Разморозка, специи и 20-минутный ужин без хлопот.',
      category: 'Полезно знать',
      isPublished: true,
      publishedAt: daysFromNow(-3),
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    ...Array.from({ length: 7 }).map((_, i) => {
      const n = i + 6;
      const categories = ['Советы', 'Рецепты', 'Полезно знать'];
      const category = categories[n % categories.length];
      return {
        id: `blog-${n}`,
        title: `Материал №${n}: вкус, свежесть и хранение`,
        content:
          'Мы собрали практичные рекомендации по выбору, хранению и приготовлению. Поделимся понятными шагами и полезными лайфхаками для кухни.',
        imageUrl: img(`Blog${n}`),
        excerpt: 'Коротко о важном: полезные советы и простые сценарии приготовления.',
        category,
        isPublished: true,
        publishedAt: daysFromNow(-(n * 2)),
        createdAt: nowTs,
        updatedAt: nowTs,
      };
    }),
  ];

  // Team
  const teamMembers = [
    {
      id: 'team-1',
      name: 'Ирина Смирнова',
      fullName: 'Ирина Смирнова',
      position: 'Руководитель отдела качества',
      bio: 'Контроль свежести на каждом этапе: от приемки до упаковки.',
      email: 'irina@delta.example',
      photoUrl: img('I.S.'),
      isActive: true,
      orderIndex: 1,
      createdAt: nowTs,
    },
    {
      id: 'team-2',
      name: 'Алексей Кузнецов',
      fullName: 'Алексей Кузнецов',
      position: 'Менеджер по закупкам',
      bio: 'Формирует продуктовую матрицу и следит за стабильностью поставок.',
      email: 'alex@delta.example',
      photoUrl: img('A.K.'),
      isActive: true,
      orderIndex: 2,
      createdAt: nowTs,
    },
    {
      id: 'team-3',
      name: 'Мария Орлова',
      fullName: 'Мария Орлова',
      position: 'Кулинарный специалист',
      bio: 'Тестирует рецепты и делает ассортимент вкусным и понятным.',
      email: 'maria@delta.example',
      photoUrl: img('M.O.'),
      isActive: true,
      orderIndex: 3,
      createdAt: nowTs,
    },
    {
      id: 'team-4',
      name: 'Дмитрий Волков',
      fullName: 'Дмитрий Волков',
      position: 'Логистика и доставка',
      bio: 'Организует бережную транспортировку и отслеживание заказов.',
      email: 'dmitry@delta.example',
      photoUrl: img('D.V.'),
      isActive: true,
      orderIndex: 4,
      createdAt: nowTs,
    },
  ];

  const certificates = [
    {
      id: 'cert-1',
      title: 'Сертификат качества ISO 9001',
      description: 'Подтверждает соблюдение системы менеджмента качества на предприятии.',
      issuer: 'ООО «Аккредитованный центр»',
      documentUrl: null,
      imageUrl: img('ISO'),
      isActive: true,
      orderIndex: 1,
      issueDate: daysFromNow(-240),
      expiryDate: daysFromNow(120),
      createdAt: nowTs,
    },
    {
      id: 'cert-2',
      title: 'Эко-сертификация продукции',
      description: 'Соответствие принципам экологичной обработки и хранения.',
      issuer: 'Независимая лаборатория «EcoCheck»',
      documentUrl: null,
      imageUrl: img('Eco'),
      isActive: true,
      orderIndex: 2,
      issueDate: daysFromNow(-180),
      expiryDate: daysFromNow(185),
      createdAt: nowTs,
    },
    {
      id: 'cert-3',
      title: 'Ветеринарно-санитарное заключение',
      description: 'Гарантия безопасности и соответствия требованиям контролирующих органов.',
      issuer: 'Гос. служба контроля',
      documentUrl: null,
      imageUrl: img('Vet'),
      isActive: true,
      orderIndex: 3,
      issueDate: daysFromNow(-120),
      expiryDate: daysFromNow(240),
      createdAt: nowTs,
    },
  ];

  const careers = [
    {
      id: 'career-1',
      title: 'Менеджер по закупкам',
      department: 'Коммерческий отдел',
      location: 'Санкт‑Петербург',
      description: 'Отвечаете за качество подбора поставщиков и стабильность ассортимента.',
      responsibilities: '• Анализ рынка\n• Поиск поставщиков\n• Контроль договорных условий',
      requirements: '• Опыт в закупках от 1 года\n• Внимательность к деталям\n• Коммуникация с партнёрами',
      employmentType: 'Полная занятость',
      salaryFrom: 90000,
      salaryTo: 130000,
      applicationDeadline: daysFromNow(21),
      isActive: true,
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'career-2',
      title: 'Кондитер / технолог (закуски)',
      department: 'Кулинарная лаборатория',
      location: 'Москва',
      description: 'Разрабатываете закуски и адаптируете рецептуры под вкус клиентов.',
      responsibilities: '• Рецептуры и дегустации\n• Подготовка техкарточек\n• Обучение команды',
      requirements: '• Профильное образование\n• Опыт разработки рецептов\n• Любовь к качеству',
      employmentType: 'Гибрид / офис',
      salaryFrom: 80000,
      salaryTo: 120000,
      applicationDeadline: daysFromNow(14),
      isActive: true,
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'career-3',
      title: 'Сотрудник складской логистики',
      department: 'Логистика',
      location: 'Казань',
      description: 'Помогаете организовать бережную подготовку заказов к отправке.',
      responsibilities: '• Комплектация заказов\n• Контроль температурных режимов\n• Маркировка',
      requirements: '• Ответственность\n• Умение работать по регламентам\n• Готовность к обучению',
      employmentType: 'Полная занятость',
      salaryFrom: 60000,
      salaryTo: 85000,
      applicationDeadline: daysFromNow(30),
      isActive: true,
      createdAt: nowTs,
      updatedAt: nowTs,
    },
  ];

  const partnerships = [
    {
      id: 'partnership-1',
      title: 'Оптовые поставки',
      type: 'Опт',
      description: 'Сотрудничество с кафе, ресторанами и магазинами: выгодные условия и стабильные поставки.',
      benefits: '• Закреплённый менеджер\n• Отгрузка по расписанию\n• Подбор ассортимента под профиль заведения',
      requirements: '• Минимальный объём заказа\n• Работа по договору\n• Соблюдение условий хранения',
      contactEmail: 'opt@delta.example',
      contactPhone: '+7 (999) 123‑45‑67',
      isActive: true,
      orderIndex: 1,
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'partnership-2',
      title: 'Дистрибьюторство в регионах',
      type: 'Дистрибьютор',
      description: 'Расширяйте присутствие бренда в вашем регионе с поддержкой команды.',
      benefits: '• Обучение и материалы для продаж\n• Маркетинговые инструменты\n• Контроль качества и логистики',
      requirements: '• Наличие складских мощностей\n• Команда продаж\n• Соблюдение стандартов бренда',
      contactEmail: 'dist@delta.example',
      contactPhone: '+7 (999) 765‑43‑21',
      isActive: true,
      orderIndex: 2,
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    {
      id: 'partnership-3',
      title: 'Франчайзинг',
      type: 'Франшиза',
      description: 'Откройте магазин под брендом «Дельта» с готовой бизнес-моделью.',
      benefits: '• Стартовый набор и бренд‑гайд\n• Сопровождение на этапе открытия\n• Поддержка ассортиментом',
      requirements: '• Партнёр с предпринимательским опытом\n• Помещение по параметрам\n• Соблюдение стандартов обслуживания',
      contactEmail: 'franchise@delta.example',
      contactPhone: '+7 (999) 222‑11‑33',
      isActive: true,
      orderIndex: 3,
      createdAt: nowTs,
      updatedAt: nowTs,
    },
  ];

  const contests = [
    {
      id: 'contest-1',
      title: 'Рыбный шеф: закажи и приготовь',
      description: 'Поделитесь фото блюда из нашей продукции. Лучшие рецепты получат призы.',
      isActive: true,
      startDate: daysFromNow(-7),
      endDate: daysFromNow(7),
      entriesCount: 128,
      prizeDescription: 'Набор премиальных морепродуктов + скидка 20%',
      createdAt: nowTs,
    },
    {
      id: 'contest-2',
      title: 'Семейный ужин недели',
      description: 'Участвуйте фотографиями домашнего ужина: от закусок до десерта.',
      isActive: true,
      startDate: daysFromNow(-3),
      endDate: daysFromNow(13),
      entriesCount: 74,
      prizeDescription: 'Сертификат на покупку на 5000 ₽',
      createdAt: nowTs,
    },
    ...Array.from({ length: 2 }).map((_, i) => {
      const idx = i + 3;
      const start = -idx * 2;
      const end = 10 + idx * 3;
      return {
        id: `contest-${idx}`,
        title: `Конкурс «Вкус моря» #${idx}`,
        description: 'Раз в несколько дней мы запускаем новый конкурс: делитесь идеями и фото блюд.',
        isActive: true,
        startDate: daysFromNow(start),
        endDate: daysFromNow(end),
        entriesCount: 30 + idx * 22,
        prizeDescription: idx % 2 === 0 ? 'Набор специй и соусов' : 'Скидка 20% на следующую покупку',
        createdAt: nowTs,
      };
    }),
  ];

  const achievements = [
    {
      id: 'ach-1',
      name: 'Первые шаги',
      description: 'Совершите первый заказ в каталоге и получите награду.',
      points: 50,
      isActive: true,
      badgeImageUrl: img('Ach1'),
    },
    {
      id: 'ach-2',
      name: 'Любитель скидок',
      description: 'Оформите заказ с применением товара со скидкой.',
      points: 120,
      isActive: true,
      badgeImageUrl: img('Ach2'),
    },
    {
      id: 'ach-3',
      name: 'Гурман недели',
      description: 'Поделитесь публикацией в галерее вкуса.',
      points: 200,
      isActive: true,
      badgeImageUrl: img('Ach3'),
    },
    {
      id: 'ach-4',
      name: 'Эксперт доставки',
      description: 'Отследите доставку и дождитесь получения заказа.',
      points: 160,
      isActive: true,
      badgeImageUrl: img('Ach4'),
    },
    ...Array.from({ length: 4 }).map((_, i) => {
      const idx = i + 5;
      const names = ['Активный участник', 'Постоянный клиент', 'Знаток вкуса', 'Командный герой'];
      const name = names[i] || `Достижение №${idx}`;
      const points = 100 + idx * 25;
      return {
        id: `ach-${idx}`,
        name,
        description: `Получите достижение за активность в сервисе «Дельта». Подробности задания — в правилах геймификации.`,
        points,
        isActive: true,
        badgeImageUrl: img(`Ach${idx}`),
      };
    }),
  ];

  const rewards = [
    {
      id: 'reward-1',
      name: 'Скидка 10% на следующий заказ',
      description: 'Применяется на товары с активной ценой.',
      discountPercent: 10,
      pointsRequired: 100,
      canAfford: true,
      isActive: true,
      createdAt: nowTs,
    },
    {
      id: 'reward-2',
      name: 'Премиум‑набор «Вкус моря»',
      description: 'Бонусный набор по баллам.',
      pointsRequired: 220,
      canAfford: true,
      isActive: true,
      createdAt: nowTs,
    },
    {
      id: 'reward-3',
      name: 'Сертификат на 500 ₽',
      description: 'Используйте сертификат при оформлении заказа.',
      pointsRequired: 300,
      canAfford: false,
      isActive: true,
      createdAt: nowTs,
    },
    ...Array.from({ length: 3 }).map((_, i) => {
      const idx = i + 4;
      const pointsRequired = 140 * idx;
      return {
        id: `reward-${idx}`,
        name: `Бонус‑предложение №${idx}`,
        description: 'Дополнительная награда за накопленные баллы.',
        discountPercent: idx % 2 === 0 ? 15 : 5,
        pointsRequired,
        canAfford: pointsRequired <= 245,
        isActive: true,
        createdAt: nowTs,
      };
    }),
  ];

  // UGC
  const ugcProductPool = [
    { id: 'demo-product-1', name: 'Сёмга холодного копчения' },
    { id: 'demo-product-2', name: 'Форель слабосолёная' },
    { id: 'demo-product-3', name: 'Сельдь атлантическая пряная' },
    { id: 'demo-product-4', name: 'Треска в сливочном маринаде' },
    { id: 'demo-product-6', name: 'Креветки тигровые' },
    { id: 'demo-product-7', name: 'Мидии в рассоле' },
    { id: 'demo-product-5', name: 'Судак запечённый' },
  ];

  const ugcPosts = [
    {
      id: 'ugc-1',
      userId: uidDemoUser,
      userDisplayName: 'Демо пользователь',
      imageUrl: img('UGC1'),
      caption: 'Семга с лимоном и зеленью — быстро и вкусно!',
      tags: ['сёмга', 'ужин', 'домашняя_кухня'],
      likesCount: 18,
      commentsCount: 2,
      isApproved: true,
      product: { id: 'demo-product-1', name: 'Сёмга холодного копчения' },
      createdAt: daysFromNow(-2),
      // поля ниже нужны для совместимости с разными вариантами UI/схемы
      text: 'Сёмга с лимоном и зеленью — быстро и вкусно!',
    },
    {
      id: 'ugc-2',
      userId: uidDemoUser,
      userDisplayName: 'Демо пользователь',
      imageUrl: img('UGC2'),
      caption: 'Форель слабосолёная: лучший старт для завтрака.',
      tags: ['форель', 'завтрак', 'лайфхак'],
      likesCount: 27,
      commentsCount: 2,
      isApproved: true,
      product: { id: 'demo-product-2', name: 'Форель слабосолёная' },
      createdAt: daysFromNow(-5),
      text: 'Форель слабосолёная: лучший старт для завтрака.',
    },
    {
      id: 'ugc-3',
      userId: uidDemoUser,
      userDisplayName: 'Демо пользователь',
      imageUrl: img('UGC3'),
      caption: 'Мидии в соусе — ресторан дома за 15 минут.',
      tags: ['мидии', 'соус', 'быстро'],
      likesCount: 12,
      commentsCount: 2,
      isApproved: true,
      product: { id: 'demo-product-7', name: 'Мидии в рассоле' },
      createdAt: daysFromNow(-9),
      text: 'Мидии в соусе — ресторан дома за 15 минут.',
    },
    ...Array.from({ length: 9 }).map((_, i) => {
      const idx = i + 4;
      const p = ugcProductPool[i % ugcProductPool.length];
      const caption = `Подача №${idx}: ${p.name} — лучший выбор для домашнего ужина`;
      return {
        id: `ugc-${idx}`,
        userId: uidDemoUser,
        userDisplayName: 'Демо пользователь',
        imageUrl: img(`UGC${idx}`),
        caption,
        tags: [p.name.split(' ')[0].toLowerCase(), 'ужин', 'рекомендация'],
        likesCount: 8 + (idx % 10),
        commentsCount: 2,
        isApproved: true,
        product: p,
        createdAt: daysFromNow(-(idx + 1)),
        text: caption,
      };
    }),
  ];

  const uidForProgress = uidDemoUser;
  const userProgress = [
    {
      id: uidForProgress,
      totalPoints: 245,
      currentLevel: 3,
      pointsToNextLevel: 55,
      ordersCount: 4,
      totalSpent: 18650,
      lastUpdatedAt: nowTs,
    },
  ];

  const userAchievements = [
    { id: 'ua-1', userId: uidForProgress, achievementId: 'ach-1', unlockedAt: daysFromNow(-16) },
    { id: 'ua-2', userId: uidForProgress, achievementId: 'ach-2', unlockedAt: daysFromNow(-10) },
    { id: 'ua-3', userId: uidForProgress, achievementId: 'ach-3', unlockedAt: daysFromNow(-6) },
    ...Array.from({ length: 3 }).map((_, i) => {
      const idx = i + 4;
      return {
        id: `ua-${idx}`,
        userId: uidForProgress,
        achievementId: `ach-${idx}`,
        unlockedAt: daysFromNow(-2 - idx),
      };
    }),
  ];

  // Orders + delivery tracking (для демонстрации)
  const demoOrders = [
    {
      id: 'order-demo-1',
      userId: uidForProgress,
      orderNumber: 'ORD-20260301-DEMO',
      totalAmount: 4310,
      discountAmount: 650,
      status: 'Delivered',
      paymentStatus: 'Paid',
      paymentMethod: 'card',
      deliveryAddress: 'ул. Морская, 12',
      deliveryCity: 'Санкт‑Петербург',
      deliveryPostalCode: '190000',
      deliveryLatitude: 59.93428,
      deliveryLongitude: 30.335098,
      trackingNumber: 'DL-777001',
      createdAt: daysFromNow(-14),
      shippedAt: daysFromNow(-12),
      deliveredAt: daysFromNow(-4),
      items: [
        { id: 'order-demo-1-item-1', productId: 'demo-product-1', productName: 'Сёмга холодного копчения', quantity: 1, unitPrice: 1390, totalPrice: 1390 },
        { id: 'order-demo-1-item-2', productId: 'demo-product-2', productName: 'Форель слабосолёная', quantity: 2, unitPrice: 1090, totalPrice: 2180 },
        { id: 'order-demo-1-item-3', productId: 'demo-product-3', productName: 'Сельдь атлантическая пряная', quantity: 1, unitPrice: 740, totalPrice: 740 },
      ],
    },
    {
      id: 'order-demo-2',
      userId: uidForProgress,
      orderNumber: 'ORD-20260310-DEMO',
      totalAmount: 3570,
      discountAmount: 0,
      status: 'Shipped',
      paymentStatus: 'Paid',
      paymentMethod: 'wallet',
      deliveryAddress: 'пр. Волжский, 5',
      deliveryCity: 'Казань',
      deliveryPostalCode: '420000',
      deliveryLatitude: 55.796127,
      deliveryLongitude: 49.106414,
      trackingNumber: 'DL-777002',
      createdAt: daysFromNow(-8),
      shippedAt: daysFromNow(-6),
      deliveredAt: null,
      items: [
        { id: 'order-demo-2-item-1', productId: 'demo-product-4', productName: 'Треска в сливочном маринаде', quantity: 1, unitPrice: 1190, totalPrice: 1190 },
        { id: 'order-demo-2-item-2', productId: 'demo-product-5', productName: 'Судак запечённый по-домашнему', quantity: 2, unitPrice: 1190, totalPrice: 2380 },
      ],
    },
    {
      id: 'order-demo-3',
      userId: uidForProgress,
      orderNumber: 'ORD-20260318-DEMO',
      totalAmount: 3780,
      discountAmount: 0,
      status: 'Pending',
      paymentStatus: 'Pending',
      paymentMethod: 'card',
      deliveryAddress: 'ул. Лабораторная, 21',
      deliveryCity: 'Москва',
      deliveryPostalCode: '101000',
      deliveryLatitude: 55.751244,
      deliveryLongitude: 37.618423,
      trackingNumber: null,
      createdAt: daysFromNow(-3),
      shippedAt: null,
      deliveredAt: null,
      items: [
        { id: 'order-demo-3-item-1', productId: 'demo-product-7', productName: 'Мидии в рассоле', quantity: 1, unitPrice: 1590, totalPrice: 1590 },
        { id: 'order-demo-3-item-2', productId: 'demo-product-6', productName: 'Креветки тигровые варёно-мороженые', quantity: 1, unitPrice: 2190, totalPrice: 2190 },
      ],
    },
  ];

  const deliveryTrackings = [
    {
      orderId: 'order-demo-1',
      trackingNumber: 'DL-777001',
      currentLocation: 'Санкт‑Петербург, сортировочный центр',
      courierId: 'courier-1',
      estimatedDeliveryDate: daysFromNow(-4),
      lastUpdatedAt: daysFromNow(-4),
      events: [
        {
          id: 'ev-1',
          eventType: 'Delivered',
          eventDescription: 'Заказ доставлен получателю',
          location: 'Санкт‑Петербург',
          comment: '',
          eventDate: daysFromNow(-4),
        },
        {
          id: 'ev-2',
          eventType: 'InTransit',
          eventDescription: 'Заказ в пути, сортировка завершена',
          location: 'Санкт‑Петербург',
          comment: '',
          eventDate: daysFromNow(-6),
        },
      ],
    },
    {
      orderId: 'order-demo-2',
      trackingNumber: 'DL-777002',
      currentLocation: 'Казань, распределительный центр',
      courierId: 'courier-2',
      estimatedDeliveryDate: daysFromNow(2),
      lastUpdatedAt: daysFromNow(-1),
      events: [
        {
          id: 'ev-1',
          eventType: 'InTransit',
          eventDescription: 'Заказ прибыл в распределительный центр',
          location: 'Казань',
          comment: '',
          eventDate: daysFromNow(-1),
        },
        {
          id: 'ev-2',
          eventType: 'Shipped',
          eventDescription: 'Заказ отправлен со склада',
          location: 'Санкт‑Петербург',
          comment: '',
          eventDate: daysFromNow(-6),
        },
      ],
    },
  ];

  const couriers = [
    {
      id: 'courier-1',
      fullName: 'Александр П.',
      phone: '+7 (900) 000‑00‑01',
      currentLocation: 'Санкт‑Петербург, Невский проспект',
      currentLatitude: 59.9343,
      currentLongitude: 30.3351,
      lastUpdatedAt: nowTs,
      isActive: true,
    },
    {
      id: 'courier-2',
      fullName: 'Екатерина С.',
      phone: '+7 (900) 000‑00‑02',
      currentLocation: 'Казань, центр',
      currentLatitude: 55.7962,
      currentLongitude: 49.1064,
      lastUpdatedAt: nowTs,
      isActive: true,
    },
  ];

  // Вставка всего
  await upsertCollection(db, 'promotions', promotions);
  await upsertCollection(db, 'blogPosts', blogPosts);
  await upsertCollection(db, 'teamMembers', teamMembers);
  await upsertCollection(db, 'certificates', certificates);
  await upsertCollection(db, 'careers', careers);
  await upsertCollection(db, 'partnerships', partnerships);
  await upsertCollection(db, 'contests', contests);
  await upsertCollection(db, 'achievements', achievements);
  await upsertCollection(db, 'rewards', rewards);
  await upsertCollection(db, 'ugcPosts', ugcPosts);
  await upsertCollection(db, 'couriers', couriers);

  // UGC comments (чтобы "реальные комментарии" были видны сразу)
  const demoCommentAuthors = [
    { uid: 'comment-user-1', display: 'Кира' },
    { uid: 'comment-user-2', display: 'Илья' },
    { uid: 'comment-user-3', display: 'Ольга' },
    { uid: 'comment-user-4', display: 'Артём' },
  ];
  const commentsPerPost = 2;
  {
    let batch = db.batch();
    let opCount = 0;

    for (let postIndex = 0; postIndex < ugcPosts.length; postIndex++) {
      const post = ugcPosts[postIndex];
      for (let i = 0; i < commentsPerPost; i++) {
        const author = demoCommentAuthors[(postIndex + i) % demoCommentAuthors.length];
        const commentId = `seed-c-${post.id}-${i + 1}`;

        const commentRef = db
          .collection('ugcPosts')
          .doc(post.id)
          .collection('comments')
          .doc(commentId);

        const text =
          i === 0 ? 'Выглядит очень аппетитно — попробую обязательно!' : 'Отличная идея, спасибо за вдохновение!';

        batch.set(
          commentRef,
          dropNulls({
            userId: author.uid,
            userDisplayName: author.display,
            text,
            createdAt: daysFromNow(-(postIndex * 2 + i + 1)),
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
  }

  // userProgress — коллекция userProgress/{uid}
  for (const p of userProgress) {
    const { id, ...data } = p;
    await db.collection('userProgress').doc(String(id)).set(data, { merge: true });
  }

  await upsertCollection(db, 'userAchievements', userAchievements);

  // profiles для тех, у кого совпадёт uid при входе в Firebase Auth
  await db.collection('users').doc(String(uidDemoUser)).set(
    {
      email: 'demo-user@example.com',
      firstName: 'Демо',
      lastName: 'Пользователь',
      role: 'user',
      isActive: true,
      createdAt: nowTs,
      lastLoginAt: nowTs,
    },
    { merge: true }
  );
  await db.collection('users').doc(String(uidDemoAdmin)).set(
    {
      email: 'demo-admin@example.com',
      firstName: 'Демо',
      lastName: 'Админ',
      role: 'admin',
      isActive: true,
      createdAt: nowTs,
      lastLoginAt: nowTs,
    },
    { merge: true }
  );

  // orders + items (subcollection)
  {
    let batch = db.batch();
    let opCount = 0;

    for (const o of demoOrders) {
      const orderRef = db.collection('orders').doc(o.id);
      batch.set(
        orderRef,
        dropNulls({
          orderNumber: o.orderNumber,
          userId: o.userId,
          totalAmount: o.totalAmount,
          discountAmount: o.discountAmount ?? 0,
          status: o.status,
          paymentStatus: o.paymentStatus,
          paymentMethod: o.paymentMethod ?? 'card',
          deliveryAddress: o.deliveryAddress ?? '',
          deliveryCity: o.deliveryCity ?? '',
          deliveryPostalCode: o.deliveryPostalCode ?? '',
          trackingNumber: o.trackingNumber ?? null,
          createdAt: o.createdAt ?? nowTs,
          shippedAt: o.shippedAt ?? null,
          deliveredAt: o.deliveredAt ?? null,
          updatedAt: nowTs,
        }),
        { merge: true }
      );
      opCount += 1;

      for (const it of o.items || []) {
        const itemRef = orderRef.collection('items').doc(it.id);
        batch.set(
          itemRef,
          dropNulls({
            productId: it.productId,
            productName: it.productName,
            quantity: it.quantity,
            unitPrice: it.unitPrice,
            totalPrice: it.totalPrice,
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
  }

  // deliveryTracking + events (subcollection)
  for (const t of deliveryTrackings) {
    const trackingRef = db.collection('deliveryTracking').doc(t.orderId);
    await trackingRef.set(
      dropNulls({
        trackingNumber: t.trackingNumber ?? null,
        currentLocation: t.currentLocation ?? null,
        currentLatitude: t.currentLatitude ?? null,
        currentLongitude: t.currentLongitude ?? null,
        estimatedDeliveryDate: t.estimatedDeliveryDate ?? null,
        lastUpdatedAt: t.lastUpdatedAt ?? nowTs,
        updatedAt: nowTs,
      }),
      { merge: true }
    );

    let batch = db.batch();
    let opCount = 0;
    for (const ev of t.events || []) {
      const evRef = trackingRef.collection('events').doc(ev.id);
      batch.set(
        evRef,
        dropNulls({
          eventType: ev.eventType ?? null,
          eventDescription: ev.eventDescription ?? ev.comment ?? null,
          location: ev.location ?? null,
          comment: ev.comment ?? null,
          eventDate: ev.eventDate ?? nowTs,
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
  }
}

async function main() {
  const projectRoot = path.join(__dirname, '..');
  const serviceAccountPath = path.join(projectRoot, 'serviceAccountKey.json');
  const serviceAccountRaw = await readFile(serviceAccountPath, 'utf8');
  const serviceAccount = JSON.parse(serviceAccountRaw);

  initializeApp({
    credential: cert(serviceAccount),
  });

  const db = getFirestore();

  const demoProductsFromExcel = await seedProductsFromExcel(db);
  console.log(`Excel: импортировано товаров в products: ${demoProductsFromExcel}`);

  await seedDemoProducts(db);
  await seedOtherCollections(db);

  console.log('Готово: сайт наполнен демо-данными (и/или из Excel).');
}

main().catch((err) => {
  console.error('Ошибка при импорте products из Excel:', err);
  process.exitCode = 1;
});


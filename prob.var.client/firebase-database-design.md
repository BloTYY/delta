# База данных Firebase (Firestore) для проекта «Дельта»

Проект: интернет-магазин ООО «Дельта» (рыба и морепродукты).  
Используется **Cloud Firestore**. Аутентификация — **Firebase Auth**.

---

## 1. Общая структура коллекций

```
firestore/
├── products              # Товары
├── categories            # Справочник категорий (опционально)
├── fishTypes             # Справочник видов рыбы (опционально)
├── promotions            # Акции
├── orders                # Заказы (подколлекция: items)
├── users                 # Профили пользователей (доп. к Firebase Auth)
├── userProgress          # Прогресс геймификации по userId
├── achievements         # Достижения
├── userAchievements      # Связь пользователь–достижение
├── rewards               # Награды
├── ugcPosts              # Посты галереи вкуса (подколлекции: likes, comments, tags)
├── contests              # Конкурсы
├── deliveryTracking      # Отслеживание доставки (подколлекция: events)
├── teamMembers           # Команда
├── certificates          # Сертификаты качества
├── careers               # Вакансии
├── partnerships          # Сотрудничество
├── blogPosts             # Блог
├── reportSubscriptions   # Подписки на отчёты (админ)
└── reports               # Сгенерированные отчёты (опционально)
```

---

## 2. Коллекции и поля

### 2.1. `products`

Документ: авто-ID или slug.

| Поле | Тип | Описание |
|------|-----|----------|
| name | string | Название |
| description | string | Описание (до 1000 символов) |
| price | number | Цена (в рублях) |
| discountPrice | number? | Цена со скидкой |
| stockQuantity | number | Остаток на складе |
| category | string? | Категория (например, "Рыба свежая") |
| fishType | string? | Вид рыбы |
| origin | string? | Происхождение |
| imageUrl | string? | URL изображения |
| isAvailable | boolean | Доступен для заказа (default: true) |
| isExclusive | boolean | Эксклюзив (default: false) |
| isProductOfMonth | boolean | Товар месяца (default: false) |
| isSuperDiscount | boolean | Супер-скидка (default: false) |
| createdAt | timestamp | Дата создания |
| updatedAt | timestamp | Дата обновления |

**Индексы (составные):**  
- `category` (Asc), `isAvailable` (Asc)  
- `fishType` (Asc), `isAvailable` (Asc)  
- `createdAt` (Desc) — для «Популярное»

---

### 2.2. `promotions`

| Поле | Тип | Описание |
|------|-----|----------|
| title | string | Название акции |
| description | string? | Описание |
| type | string | "ProductOfMonth" \| "SuperDiscount" \| "Accumulative" \| "Seasonal" \| "SpecialOffer" |
| productId | string? | Ссылка на товар (document id из products) |
| discountPercent | number? | Процент скидки |
| discountAmount | number? | Сумма скидки |
| startDate | timestamp | Начало акции |
| endDate | timestamp | Конец акции |
| imageUrl | string? | Картинка акции |
| isActive | boolean | Активна (default: true) |
| minPurchaseAmount | number? | Мин. сумма для накопительной |
| createdAt | timestamp | |
| updatedAt | timestamp | |

**Запросы:** активные за период: `where('isActive','==',true)`, `where('endDate','>=', now)`, `where('startDate','<=', now)`.

---

### 2.3. `orders`

Коллекция заказов. ID документа — можно генерировать как `ORD-YYYYMMDD-{random}` или авто-ID.

| Поле | Тип | Описание |
|------|-----|----------|
| orderNumber | string | Уникальный номер (например, ORD-20240215-ABC1) |
| userId | string | UID из Firebase Auth |
| totalAmount | number | Сумма заказа |
| discountAmount | number? | Скидка |
| status | string | "Pending" \| "Confirmed" \| "Processing" \| "Shipped" \| "InTransit" \| "Delivered" \| "Cancelled" |
| paymentStatus | string | "Pending" \| "Paid" \| "Failed" \| "Refunded" |
| paymentMethod | string? | "card" \| "wallet" \| "installment" \| "other" |
| deliveryAddress | string? | Адрес |
| deliveryCity | string? | Город |
| deliveryPostalCode | string? | Индекс |
| trackingNumber | string? | Трек-номер |
| createdAt | timestamp | |
| shippedAt | timestamp? | |
| deliveredAt | timestamp? | |

**Подколлекция `orders/{orderId}/items`** — позиции заказа:

| Поле | Тип | Описание |
|------|-----|----------|
| productId | string | ID товара |
| productName | string | Название (денормализация) |
| quantity | number | Количество |
| unitPrice | number | Цена за единицу на момент заказа |
| totalPrice | number | unitPrice * quantity |

**Индексы:**  
- `userId` (Asc), `createdAt` (Desc) — список заказов пользователя  
- `orderNumber` (Asc) — уникальный  
- `trackingNumber` (Asc) — поиск по треку  

---

### 2.4. `users`

Дополнительный профиль к Firebase Auth. **Document ID = Firebase Auth UID.**

| Поле | Тип | Описание |
|------|-----|----------|
| email | string | Email (дублируем из Auth для удобства) |
| firstName | string? | Имя |
| lastName | string? | Фамилия |
| role | string | "user" \| "admin" (default: "user") |
| isActive | boolean | (default: true) |
| createdAt | timestamp | |
| lastLoginAt | timestamp? | |

Создаётся при регистрации (Cloud Function или из клиента после `createUserWithEmailAndPassword`).

---

### 2.5. `userProgress`

Один документ на пользователя. **Document ID = userId (Firebase Auth UID).**

| Поле | Тип | Описание |
|------|-----|----------|
| totalPoints | number | Всего баллов (default: 0) |
| currentLevel | number | Уровень (default: 1) |
| pointsToNextLevel | number | Баллов до след. уровня (default: 100) |
| ordersCount | number | Количество заказов (default: 0) |
| totalSpent | number | Сумма покупок (default: 0) |
| lastUpdatedAt | timestamp | |

Создаётся при первом заказе или при первом заходе в «Рыбный квест».

---

### 2.6. `achievements`

| Поле | Тип | Описание |
|------|-----|----------|
| name | string | Название достижения |
| description | string? | Описание |
| badgeImageUrl | string? | URL бейджа |
| category | string? | Категория |
| pointsRequired | number | Нужно баллов |
| isActive | boolean | (default: true) |
| createdAt | timestamp | |

---

### 2.7. `userAchievements`

Связь «пользователь получил достижение». Document ID — например `{userId}_{achievementId}`.

| Поле | Тип | Описание |
|------|-----|----------|
| userId | string | UID пользователя |
| achievementId | string | ID документа из achievements |
| unlockedAt | timestamp | Когда получено |

**Индексы:**  
- `userId` (Asc), `unlockedAt` (Desc) — достижения пользователя.

---

### 2.8. `rewards`

| Поле | Тип | Описание |
|------|-----|----------|
| name | string | Название награды |
| description | string? | Описание |
| rewardType | string | "Discount" \| "Merch" \| "ExclusiveProduct" \| "SuperPrize" |
| discountPercent | number? | Процент скидки |
| productId | string? | ID товара (для ExclusiveProduct) |
| pointsRequired | number | Нужно баллов |
| isSuperPrize | boolean | (default: false) |
| superPrizeDescription | string? | Описание суперприза |
| superPrizeValue | number? | Стоимость суперприза |
| isActive | boolean | (default: true) |
| createdAt | timestamp | |

---

### 2.9. `ugcPosts`

Посты «Галерея вкуса».

| Поле | Тип | Описание |
|------|-----|----------|
| userId | string | Автор (UID) |
| userDisplayName | string? | Имя для отображения (денормализация) |
| productId | string? | Связанный товар |
| contestId | string? | Участие в конкурсе |
| caption | string? | Подпись |
| imageUrl | string | URL фото (или path в Storage) |
| likesCount | number | Число лайков (default: 0) |
| commentsCount | number | Число комментариев (default: 0) |
| isApproved | boolean | Прошло модерацию (default: false) |
| isContestEntry | boolean | (default: false) |
| createdAt | timestamp | |

**Подколлекция `ugcPosts/{postId}/likes`** — кто лайкнул (для проверки «уже лайкнул»):

| Поле | Тип |
|------|-----|
| userId | string |
| createdAt | timestamp |

Document ID = userId (один лайк от пользователя на пост).

**Подколлекция `ugcPosts/{postId}/comments`**:

| Поле | Тип | Описание |
|------|-----|----------|
| userId | string | Автор |
| userDisplayName | string? | Имя |
| text | string | Текст комментария |
| createdAt | timestamp | |

**Подколлекция `ugcPosts/{postId}/tags`** (или массив `tagNames` в документе поста):

| Поле | Тип |
|------|-----|
| tagName | string |

**Индексы:**  
- `isApproved` (Asc), `createdAt` (Desc) — лента  
- `userId` (Asc), `createdAt` (Desc) — посты пользователя  
- `contestId` (Asc), `createdAt` (Desc) — посты конкурса  

---

### 2.10. `contests`

| Поле | Тип | Описание |
|------|-----|----------|
| title | string | Название |
| description | string? | Описание |
| startDate | timestamp | Начало |
| endDate | timestamp | Окончание |
| prizeDescription | string? | Призы |
| isActive | boolean | (default: true) |
| createdAt | timestamp | |

---

### 2.11. `deliveryTracking`

Один документ на заказ. **Document ID = orderId** (или тот же ID, что у заказа).

| Поле | Тип | Описание |
|------|-----|----------|
| orderId | string | ID заказа |
| trackingNumber | string? | Трек-номер |
| currentLatitude | number? | Широта |
| currentLongitude | number? | Долгота |
| currentLocation | string? | Текстовое описание |
| estimatedDeliveryDate | timestamp? | Ожидаемая доставка |
| lastUpdatedAt | timestamp | |

**Подколлекция `deliveryTracking/{trackingId}/events`** — история событий:

| Поле | Тип | Описание |
|------|-----|----------|
| eventDescription | string | Текст события |
| latitude | number? | Широта |
| longitude | number? | Долгота |
| location | string? | Место |
| eventDate | timestamp | |

---

### 2.12. `teamMembers`

| Поле | Тип | Описание |
|------|-----|----------|
| name | string | Имя |
| position | string? | Должность |
| bio | string? | О себе |
| photoUrl | string? | Фото |
| email | string? | Email |
| orderIndex | number | Порядок вывода (default: 0) |
| isActive | boolean | (default: true) |
| createdAt | timestamp | |

---

### 2.13. `certificates`

Сертификаты качества.

| Поле | Тип | Описание |
|------|-----|----------|
| title | string | Название |
| description | string? | Описание |
| imageUrl | string? | Изображение |
| documentUrl | string? | Ссылка на PDF |
| issueDate | timestamp? | Дата выдачи |
| expiryDate | timestamp? | Срок действия |
| issuer | string? | Кто выдал |
| orderIndex | number | Порядок (default: 0) |
| isActive | boolean | (default: true) |
| createdAt | timestamp | |

---

### 2.14. `careers`

Вакансии.

| Поле | Тип | Описание |
|------|-----|----------|
| title | string | Название вакансии |
| department | string? | Отдел |
| description | string? | Описание |
| requirements | string? | Требования |
| responsibilities | string? | Обязанности |
| location | string? | Город |
| employmentType | string? | Тип занятости |
| salaryFrom | number? | Зарплата от |
| salaryTo | number? | Зарплата до |
| applicationDeadline | timestamp? | Срок приёма заявок |
| isActive | boolean | (default: true) |
| createdAt | timestamp | |
| updatedAt | timestamp | |

---

### 2.15. `partnerships`

Сотрудничество (опт, франшиза и т.д.).

| Поле | Тип | Описание |
|------|-----|----------|
| title | string | Заголовок |
| type | string? | "Опт" \| "Дистрибьюторство" \| "Франчайзинг" |
| description | string? | Описание |
| benefits | string? | Преимущества |
| requirements | string? | Условия |
| contactEmail | string? | Email |
| contactPhone | string? | Телефон |
| orderIndex | number | (default: 0) |
| isActive | boolean | (default: true) |
| createdAt | timestamp | |
| updatedAt | timestamp | |

---

### 2.16. `blogPosts`

Блог.

| Поле | Тип | Описание |
|------|-----|----------|
| title | string | Заголовок |
| slug | string? | URL (уникальный) |
| excerpt | string? | Краткое описание |
| content | string? | Текст (или хранить в Storage) |
| imageUrl | string? | Обложка |
| category | string? | Категория |
| isPublished | boolean | Опубликован (default: false) |
| publishedAt | timestamp? | Дата публикации |
| createdAt | timestamp | |
| updatedAt | timestamp | |

**Индекс:** `isPublished` (Asc), `publishedAt` (Desc).

---

### 2.17. `reportSubscriptions`

Подписки админов на отчёты.

| Поле | Тип | Описание |
|------|-----|----------|
| email | string | Email получателя |
| reportType | string | "Sales" \| "Traffic" \| "Conversion" \| "Financial" \| "Gamification" \| "Ugc" \| "Logistics" |
| period | string | "Daily" \| "Weekly" \| "Monthly" |
| isActive | boolean | (default: true) |
| createdAt | timestamp | |

---

### 2.18. `reports` (опционально)

Сохранённые отчёты.

| Поле | Тип | Описание |
|------|-----|----------|
| reportType | string | Тип отчёта |
| period | string | Период |
| reportDate | timestamp | Дата отчёта |
| dataJson | string? | JSON с данными |
| pdfUrl | string? | Ссылка на PDF (Storage) |
| excelUrl | string? | Ссылка на Excel |
| generatedAt | timestamp | |

---

## 3. Справочники (опционально)

Если категории и виды рыбы хранить отдельно:

**`categories`**  
- id (document id), name, orderIndex

**`fishTypes`**  
- id (document id), name, orderIndex

Либо хранить только уникальные значения из `products` (category, fishType) и получать их запросом/агрегацией.

---

## 4. Firebase Storage

Структура папок для файлов:

```
storage/
├── products/          # Фото товаров (productId или имя файла)
├── ugc/               # Фото пользователей (userId/postId или имя)
├── promotions/        # Картинки акций
├── team/              # Фото команды
├── certificates/      # Сканы сертификатов
├── blog/              # Картинки статей блога
└── reports/           # PDF/Excel отчёты (по дате или id)
```

Правила: запись в `ugc/` — только аутентифицированным; чтение — по необходимости (публичное для галереи, закрытое для отчётов).

---

## 5. Правила безопасности Firestore (пример)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isAuth() {
      return request.auth != null;
    }
    function isOwner(userId) {
      return isAuth() && request.auth.uid == userId;
    }
    function isAdmin() {
      return isAuth() && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    match /products/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /promotions/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /orders/{orderId} {
      allow read, create: if isOwner(resource.data.userId);
      allow update, delete: if isOwner(resource.data.userId) || isAdmin();
      match /items/{itemId} {
        allow read, write: if isOwner(get(/databases/$(database)/documents/orders/$(orderId)).data.userId);
      }
    }
    match /users/{userId} {
      allow read: if isOwner(userId) || isAdmin();
      allow create: if isAuth() && request.auth.uid == userId;
      allow update: if isOwner(userId) || isAdmin();
    }
    match /userProgress/{userId} {
      allow read, write: if isOwner(userId) || isAdmin();
    }
    match /achievements/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /userAchievements/{id} {
      allow read: if isAuth();
      allow create: if isAuth();
      allow update, delete: if isAdmin();
    }
    match /rewards/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /ugcPosts/{postId} {
      allow read: if resource.data.isApproved == true || isAuth();
      allow create: if isAuth();
      allow update: if isOwner(resource.data.userId) || isAdmin();
      allow delete: if isOwner(resource.data.userId) || isAdmin();
      match /likes/{likeId} {
        allow read: if true;
        allow write: if isAuth();
      }
      match /comments/{commentId} {
        allow read: if true;
        allow create: if isAuth();
        allow update, delete: if isAuth();
      }
      match /tags/{tagId} {
        allow read, write: if isAuth();
      }
    }
    match /contests/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /deliveryTracking/{id} {
      allow read: if isAuth();
      allow write: if isAdmin();
    }
    match /teamMembers/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /certificates/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /careers/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /partnerships/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /blogPosts/{id} {
      allow read: if resource.data.isPublished == true || isAdmin();
      allow write: if isAdmin();
    }
    match /reportSubscriptions/{id} {
      allow read, write: if isAdmin();
    }
    match /reports/{id} {
      allow read, write: if isAdmin();
    }
  }
}
```

---

## 6. Соответствие API → Firestore

| Текущий API (backend) | Действие в Firestore |
|------------------------|----------------------|
| GET /products | `collection('products').where('isAvailable','==',true)` + фильтры |
| GET /products/:id | `doc('products', id).get()` |
| GET /products/categories | Уникальные значения из products или коллекция categories |
| GET /promotions/active | `promotions` где isActive, startDate ≤ now ≤ endDate |
| POST /orders | `collection('orders').add(...)` + `orders/{id}/items` batch |
| GET /orders | `orders.where('userId','==',uid).orderBy('createdAt','desc')` |
| GET /delivery/track/:orderId | `doc('deliveryTracking', orderId).get()` + subcollection events |
| GET /gamification/progress | `doc('userProgress', uid).get()` |
| GET /gamification/achievements | userAchievements по userId + achievements |
| GET /ugc/posts | ugcPosts.where('isApproved','==',true).orderBy('createdAt','desc')` |
| POST /ugc/posts/:id/like | Добавить в subcollection likes (doc id = userId) или обновить likesCount |
| GET /info/team | `teamMembers.where('isActive','==',true).orderBy('orderIndex')` |
| GET /info/certificates | `certificates.where('isActive','==',true)` |
| GET /info/careers | `careers.where('isActive','==',true)` |
| GET /info/partnerships | `partnerships.where('isActive','==',true)` |
| Auth | Firebase Auth (email/password); профиль в `users/{uid}` |

---

## 7. Инициализация в проекте

1. Создать проект в [Firebase Console](https://console.firebase.google.com).
2. Включить **Authentication** (Email/Password).
3. Создать базу **Firestore** в режиме production, затем добавить правила выше.
4. Включить **Storage**, настроить правила для папок выше.
5. В клиенте установить: `npm i firebase`.
6. Создать `src/firebase.js` (или `firebase.config.js`):

```javascript
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
```

7. Заменить вызовы REST API на чтение/запись Firestore (и при необходимости — Auth и Storage) по этой схеме.

---

Этот документ можно использовать как единственный источник правды при реализации базы на Firebase под ваш проект «Дельта».

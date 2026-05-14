# Словарь данных (Cloud Firestore)

Проект веб‑клиента: **delta-b16c5** (см. `src/firebase.js`). Ниже описаны логические сущности, коллекции, подколлекции и поля, которые использует приложение и правила безопасности `firestore.rules`. Тип **Timestamp** — серверное или клиентское время Firestore; в JSON‑экспорте сериализуется в ISO‑8601.

---

## Обозначения

| Колонка | Смысл |
|--------|--------|
| **Идентификатор** | `documentId` или составной путь |
| **Обяз.** | ожидается при создании/логике UI |
| **Индексы** | при необходимости составных запросов — см. `firestore.indexes.json` |

---

## 1. Справочники и каталог

### 1.1. `products` — товарная позиция

| Поле | Тип | Обяз. | Описание |
|------|-----|-------|----------|
| `name` | string | да | Название |
| `description` | string | да* | Описание (*валидация админки) |
| `category` | string | да* | Категория каталога |
| `fishType` | string | да* | Вид/тип рыбы |
| `price` | number | да | Базовая цена |
| `discountPrice` | number \| null | нет | Цена со скидкой |
| `stockQuantity` | number | да | Остаток |
| `isAvailable` | boolean | да | Показывать в витрине |
| `isExclusive` | boolean | нет | Премиум‑метка |
| `isProductOfMonth` | boolean | нет | «Товар месяца» |
| `isSuperDiscount` | boolean | нет | Супер‑скидка |
| `imageUrl` | string | да* | URL (https или data:image/jpeg;base64,…) или путь `/products/...` |
| `origin` | string \| null | нет | Происхождение |
| `createdAt` | Timestamp | да | Создание |
| `updatedAt` | Timestamp | нет | Обновление |

**Доступ:** чтение всем; запись — только роль `admin` в документе `users/{uid}`.

### 1.2. `categories` — справочник категорий (опционально)

Используется для нормализации фильтров; поля зависят от данных импорта. Типично: `name`, `orderIndex`, `isActive`.

### 1.3. `fishTypes` — справочник видов рыбы (опционально)

Аналогично `categories`.

---

## 2. Пользователи и геймификация

### 2.1. `users` — профиль

| Поле | Тип | Описание |
|------|-----|------------|
| `email` | string | Email |
| `firstName` | string \| null | Имя |
| `lastName` | string \| null | Фамилия |
| `role` | string | `user` \| `admin` |
| `isActive` | boolean | Активность |
| `createdAt` | Timestamp | Регистрация |
| `lastLoginAt` | Timestamp | Последний вход |

**Доступ:** владелец или админ.

### 2.2. `userProgress` — прогресс (ключ документа = `uid`)

| Поле | Тип | Описание |
|------|-----|------------|
| `totalPoints` | number | Баллы |
| `currentLevel` | number | Уровень |
| `pointsToNextLevel` | number | Порог следующего уровня |
| `ordersCount` | number | Число заказов |
| `totalSpent` | number | Сумма покупок |
| `lastUpdatedAt` | Timestamp | Обновление |

### 2.3. `achievements` — справочник достижений

| Поле | Тип | Описание |
|------|-----|------------|
| `name` | string | Название |
| `description` | string | Описание |
| `badgeImageUrl` | string \| null | Картинка бейджа |
| `category` | string | Группа (в актуальных данных) |
| `pointsRequired` | number | Порог баллов (в актуальных данных) |
| `points` | number | Альтернативное поле в демо‑сиде |
| `isActive` | boolean | Показ в каталоге достижений |
| `createdAt` | Timestamp | нет в сиде, может быть в импорте |

### 2.4. `userAchievements` — факт разблокировки

| Поле | Тип | Описание |
|------|-----|------------|
| `userId` | string | Пользователь |
| `achievementId` | string | Ссылка на `achievements` |
| `unlockedAt` | Timestamp | Когда получено |

### 2.5. `rewards` — награды за баллы

| Поле | Тип | Описание |
|------|-----|------------|
| `name` | string | Название |
| `description` | string | Описание |
| `discountPercent` | number | опционально, % скидки |
| `pointsRequired` | number | Стоимость в баллах |
| `canAfford` | boolean | демо‑флаг доступности |
| `isActive` | boolean | Активна |
| `createdAt` | Timestamp | Создание |

### 2.6. `contests` — конкурсы

| Поле | Тип | Описание |
|------|-----|------------|
| `title` | string | Заголовок |
| `description` | string | Текст |
| `isActive` | boolean | Активен |
| `startDate` | Timestamp | Начало |
| `endDate` | Timestamp | Конец |
| `entriesCount` | number | демо: число заявок |
| `prizeDescription` | string | Приз |
| `createdAt` | Timestamp | Создание |

---

## 3. Заказы и доставка

### 3.1. `orders` — заказ

| Поле | Тип | Описание |
|------|-----|------------|
| `orderNumber` | string | Человекочитаемый номер |
| `userId` | string | Владелец (Firebase Auth uid) |
| `totalAmount` | number | Сумма |
| `discountAmount` | number | Скидка |
| `status` | string | `Pending`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`, `Taken` (курьер) |
| `paymentStatus` | string | например `Pending`, `Paid` |
| `paymentMethod` | string | `card`, `wallet`, … |
| `deliveryAddress` | string | Адрес |
| `deliveryCity` | string | Город |
| `deliveryPostalCode` | string | Индекс |
| `deliveryLatitude` | number | опц., широта |
| `deliveryLongitude` | number | опц., долгота |
| `trackingNumber` | string \| null | Трекинг |
| `assignedCourierId` | string | опц., курьер |
| `assignedCourierLogin` | string | опц. |
| `takenAt` | Timestamp | опц., взят курьером |
| `createdAt` | Timestamp | Создан |
| `shippedAt` | Timestamp \| null | Отправлен |
| `deliveredAt` | Timestamp \| null | Доставлен |
| `updatedAt` | Timestamp | Изменение |

### 3.2. `orders/{orderId}/items` — позиции заказа

| Поле | Тип | Описание |
|------|-----|------------|
| `productId` | string | Ссылка на товар |
| `productName` | string | Снимок названия |
| `quantity` | number | Количество |
| `unitPrice` | number | Цена за единицу |
| `totalPrice` | number | Сумма строки |

### 3.3. `deliveryTracking` — трекинг (часто id = `orderId`)

Документ может дополняться курьерским приложением. Поля из правил и кода:

| Поле | Тип | Описание |
|------|-----|------------|
| `orderId` | string | Связь с заказом |
| `orderNumber` | string | опц. |
| `orderTitle` | string | опц. |
| `status` | string | `Taken`, `Delivered`, … |
| `assignedCourierId` | string | Курьер |
| `assignedCourierLogin` | string | Логин курьера |
| `startedAt` | Timestamp | Старт |
| `updatedAt` | Timestamp | Обновление |
| `deliveredAt` | Timestamp \| null | Доставка |
| `trackingNumber` | string \| null | Номер |
| `currentLocation` | string \| null | Текстовая метка |
| `currentLatitude` | number \| null | координаты |
| `currentLongitude` | number \| null | |
| `estimatedDeliveryDate` | Timestamp \| null | Ожидаемая дата |
| `lastUpdatedAt` | Timestamp \| null | Последнее обновление |

### 3.4. `deliveryTracking/{id}/events` — события трекинга

| Поле | Тип | Описание |
|------|-----|------------|
| `eventType` | string | `Taken`, `Shipped`, `InTransit`, `Delivered`, … |
| `eventDescription` | string | Текст |
| `location` | string \| null | Где произошло |
| `comment` | string \| null | Комментарий |
| `eventDate` | Timestamp | Время события |

### 3.5. `couriers` — телеметрия курьера

| Поле | Тип | Описание |
|------|-----|------------|
| `login` | string | опц., идентификатор сессии |
| `latitude` / `longitude` или `currentLatitude` / `currentLongitude` | number | Координаты |
| `address` | string \| null | Адрес/метка |
| `lastSeenAt` / `lastUpdatedAt` | Timestamp | Время |
| `fullName`, `phone`, `isActive` | | демо‑поля |

**Доступ:** чтение всем; create/update с ограничением набором полей (см. правила).

---

## 4. Маркетинг и контент

### 4.1. `promotions` — акции

| Поле | Тип | Описание |
|------|-----|------------|
| `title` | string | Заголовок |
| `description` | string | Текст |
| `type` | string | `SpecialOffer`, `Seasonal`, `Accumulative`, … |
| `isActive` | boolean | Активна |
| `startDate` | Timestamp | Начало |
| `endDate` | Timestamp | Конец |
| `imageUrl` | string | Изображение |
| `product` | map | `{ id, name? }` — связанный товар |
| `createdAt`, `updatedAt` | Timestamp | Служебные |

### 4.2. `blogPosts` — статьи блога

| Поле | Тип | Описание |
|------|-----|------------|
| `title` | string | Заголовок |
| `content` | string | HTML/текст |
| `excerpt` | string | Анонс |
| `category` | string | Рубрика |
| `imageUrl` | string | Обложка |
| `isPublished` | boolean | Опубликовано |
| `publishedAt` | Timestamp | Дата публикации |
| `createdAt`, `updatedAt` | Timestamp | Служебные |

### 4.3. `ugcPosts` — пользовательский контент (галерея)

| Поле | Тип | Описание |
|------|-----|------------|
| `userId` | string | Автор |
| `userDisplayName` | string \| null | Имя для UI |
| `imageUrl` | string | Фото |
| `caption` / `text` | string | Подпись |
| `tags` | array\<string\> | Теги |
| `likesCount` | number | Счётчик лайков |
| `commentsCount` | number | Счётчик комментариев |
| `isApproved` | boolean | Модерация |
| `product` | map | `{ id, name }` |
| `createdAt` | Timestamp | Создание |

#### Подколлекция `ugcPosts/{postId}/likes/{likeId}`

Обычно `likeId` = `userId`. Поля: `userId`, `createdAt`.

#### Подколлекция `ugcPosts/{postId}/comments/{commentId}`

| Поле | Тип | Описание |
|------|-----|------------|
| `userId` | string | Автор |
| `userDisplayName` | string \| null | Имя |
| `text` | string | Текст |
| `createdAt` | Timestamp | Время |

#### Подколлекция `ugcPosts/{postId}/tags/{tagId}`

Гибкая схема тегов (доступ по правилам для авторизованных).

---

## 5. Раздел «О компании»

### 5.1. `teamMembers`

| Поле | Тип | Описание |
|------|-----|------------|
| `name`, `fullName` | string | Имя |
| `position` | string | Должность |
| `bio` | string | Биография |
| `email` | string \| null | Контакт |
| `photoUrl` | string | Фото |
| `isActive` | boolean | Показ |
| `orderIndex` | number | Сортировка |
| `createdAt` | Timestamp | нет в выборке обязательности |

### 5.2. `certificates`

| Поле | Тип | Описание |
|------|-----|------------|
| `title` | string | Название |
| `description` | string | Описание |
| `issuer` | string | Кем выдан |
| `documentUrl` | string \| null | Ссылка на файл |
| `imageUrl` | string | Картинка |
| `isActive` | boolean | Показ |
| `orderIndex` | number | Сортировка |
| `issueDate`, `expiryDate` | Timestamp | Сроки |
| `createdAt` | Timestamp | |

### 5.3. `careers` — вакансии

| Поле | Тип | Описание |
|------|-----|------------|
| `title` | string | Должность |
| `department` | string | Отдел |
| `location` | string | Локация |
| `description` | string | Описание |
| `responsibilities` | string | Обязанности |
| `requirements` | string | Требования |
| `employmentType` | string | Тип занятости |
| `salaryFrom`, `salaryTo` | number | Вилка |
| `applicationDeadline` | Timestamp | Дедлайн отклика |
| `isActive` | boolean | Показ |
| `createdAt`, `updatedAt` | Timestamp | |

### 5.4. `partnerships` — партнёрские программы

| Поле | Тип | Описание |
|------|-----|------------|
| `title` | string | Название |
| `type` | string | Опт / дистрибьютор / франшиза |
| `description` | string | Описание |
| `benefits` | string | Преимущества |
| `requirements` | string | Требования |
| `contactEmail`, `contactPhone` | string | Контакты |
| `isActive` | boolean | Показ |
| `orderIndex` | number | Сортировка |
| `createdAt`, `updatedAt` | Timestamp | |

---

## 6. Поддержка и отчёты

### 6.1. `supportRequests`

| Поле | Тип | Описание |
|------|-----|------------|
| `userId` | string | Автор |
| `orderNumber` | string \| null | Связанный заказ |
| `message` | string | Текст обращения |
| `status` | string | например `new` |
| `createdAt` | Timestamp | Создание |

### 6.2. `reports` и `reportSubscriptions`

Используются админ‑функциями; схема документов задаётся бизнес‑логикой, доступ только `admin` (см. правила).

---

## 7. Служебное

### 7.1. `_app_metadata`

Системные записи (например, документ `tables` со списком имён таблиц для админ‑инструментов). Не является частью публичного API сайта.

---

## Связь с кодом

| Область | Файлы |
|---------|--------|
| Сервисы CRUD / запросы | `src/services/firebase/*.js` |
| Правила безопасности | `firestore.rules` |
| Индексы | `firestore.indexes.json` |
| Демо‑наполнение | `scripts/seed-firestore.js`, `scripts/import-delta-demo-xlsx.js` |
| Полный дамп (локально, не в Git) | `npm run export-firestore` → `firestore-export.json` |

---

*Документ отражает состояние кодовой базы клиента; при расхождении с продакшен‑данными приоритет имеют фактические документы в консоли Firebase.*

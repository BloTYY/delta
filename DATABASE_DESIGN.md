# ЧАСТЬ 2. ПРОЕКТИРОВАНИЕ БАЗЫ ДАННЫХ
## Система "Дельта" - Рыбный магазин

---

## 1. ER-ДИАГРАММА СИСТЕМЫ

### Описание предметной области

Система "Дельта" представляет собой информационную систему для рыбного магазина, которая включает:
- Управление каталогом товаров (рыба и морепродукты)
- Оформление и обработку заказов
- Отслеживание доставки
- Систему геймификации с достижениями и наградами
- UGC-платформу для пользовательского контента
- Автоматическую генерацию отчетов
- Административную панель

### ER-Диаграмма (Entity-Relationship Diagram)

```
┌─────────────────────────────────────────────────────────────────┐
│                         БАЗА ДАННЫХ                             │
│                      "DeltaFishStore"                           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────┐
│       Users         │
├─────────────────────┤
│ PK Id (string)      │
│    Email (string)   │
│    UserName         │
│    FirstName        │
│    LastName         │
│    CreatedAt        │
│    LastLoginAt      │
│    IsActive         │
└─────────────────────┘
         │
         │ 1:N
         │
         ├─────────────────────────────────┐
         │                                 │
         │                                 │
    ┌────▼─────┐                    ┌─────▼──────┐
    │  Orders  │                    │UserProgress │
    ├──────────┤                    ├─────────────┤
    │PK Id     │                    │PK Id        │
    │FK UserId │                    │FK UserId (1:1)│
    │   OrderNumber                  │   TotalPoints│
    │   TotalAmount                  │   CurrentLevel│
    │   Status                       │   OrdersCount│
    │   PaymentStatus                │   TotalSpent │
    │   DeliveryAddress              └──────────────┘
    │   DeliveryCity
    │   TrackingNumber
    │   CreatedAt
    │   ShippedAt
    │   DeliveredAt
    └────┬─────┘
         │ 1:N
         │
    ┌────▼──────────┐
    │  OrderItems   │
    ├───────────────┤
    │PK Id          │
    │FK OrderId     │
    │FK ProductId   │
    │   Quantity    │
    │   UnitPrice   │
    │   TotalPrice  │
    └───────┬───────┘
            │
            │ N:1
            │
    ┌───────▼───────┐
    │   Products    │
    ├───────────────┤
    │PK Id          │
    │   Name        │
    │   Description │
    │   Price       │
    │   DiscountPrice│
    │   StockQuantity│
    │   Category    │
    │   FishType    │
    │   Origin      │
    │   ImageUrl    │
    │   IsAvailable │
    │   IsExclusive │
    │   CreatedAt   │
    │   UpdatedAt   │
    └───────┬───────┘
            │
            │ 1:N
            │
    ┌───────▼──────────┐
    │   DeliveryTracking│
    ├───────────────────┤
    │PK Id              │
    │FK OrderId (1:1)   │
    │   TrackingNumber  │
    │   CurrentLatitude │
    │   CurrentLongitude│
    │   CurrentLocation │
    │   EstimatedDelivery│
    │   LastUpdatedAt   │
    └───────┬───────────┘
            │
            │ 1:N
            │
    ┌───────▼──────────┐
    │  DeliveryEvents  │
    ├───────────────────┤
    │PK Id              │
    │FK DeliveryTrackingId│
    │   EventDescription│
    │   Latitude        │
    │   Longitude       │
    │   Location        │
    │   EventDate       │
    └───────────────────┘

┌─────────────────────┐
│    Achievements     │
├─────────────────────┤
│PK Id                │
│   Name              │
│   Description       │
│   BadgeImageUrl     │
│   Category          │
│   PointsRequired    │
│   IsActive          │
│   CreatedAt         │
└───────┬─────────────┘
        │
        │ 1:N
        │
┌───────▼──────────────┐
│  UserAchievements   │
├──────────────────────┤
│PK Id                 │
│FK UserId             │
│FK AchievementId      │
│   UnlockedAt         │
└──────────────────────┘

┌─────────────────────┐
│      Rewards       │
├─────────────────────┤
│PK Id                │
│   Name              │
│   Description       │
│   RewardType        │
│   DiscountPercent   │
│   ProductId (FK)    │
│   PointsRequired    │
│   IsActive          │
│   CreatedAt         │
└─────────────────────┘

┌─────────────────────┐
│      UgcPosts       │
├─────────────────────┤
│PK Id                │
│FK UserId            │
│FK ProductId (NULL)  │
│FK ContestId (NULL)  │
│   Caption           │
│   ImageUrl          │
│   LikesCount        │
│   CommentsCount     │
│   IsApproved        │
│   IsContestEntry    │
│   CreatedAt         │
└───────┬─────────────┘
        │
        │ 1:N
        ├─────────────────┬─────────────────┐
        │                 │                 │
┌───────▼──────────┐ ┌────▼────────┐ ┌─────▼─────────┐
│   UgcLikes      │ │ UgcComments │ │   UgcTags     │
├─────────────────┤ ├──────────────┤ ├───────────────┤
│PK Id            │ │PK Id         │ │PK Id          │
│FK UserId        │ │FK UserId     │ │FK PostId      │
│FK PostId        │ │FK PostId     │ │   TagName     │
│   CreatedAt     │ │   Text       │ └───────────────┘
└─────────────────┘ │   CreatedAt  │
                    └──────────────┘

┌─────────────────────┐
│      Contests       │
├─────────────────────┤
│PK Id                │
│   Title             │
│   Description       │
│   StartDate         │
│   EndDate           │
│   PrizeDescription  │
│   IsActive          │
│   CreatedAt         │
└─────────────────────┘

┌─────────────────────┐
│      Reports        │
├─────────────────────┤
│PK Id                │
│   ReportType        │
│   Period            │
│   ReportDate        │
│   DataJson          │
│   PdfUrl            │
│   ExcelUrl          │
│   GeneratedAt       │
└─────────────────────┘

┌─────────────────────┐
│ ReportSubscriptions │
├─────────────────────┤
│PK Id                │
│   Email             │
│   ReportType        │
│   Period            │
│   IsActive          │
│   CreatedAt         │
└─────────────────────┘
```

### Описание связей (Relationships)

1. **Users → Orders** (1:N)
   - Один пользователь может иметь множество заказов
   - ON DELETE: RESTRICT (нельзя удалить пользователя с заказами)

2. **Orders → OrderItems** (1:N)
   - Один заказ содержит множество позиций
   - ON DELETE: CASCADE (при удалении заказа удаляются позиции)

3. **Products → OrderItems** (1:N)
   - Один товар может быть в множестве заказов
   - ON DELETE: RESTRICT (нельзя удалить товар, который есть в заказах)

4. **Orders → DeliveryTracking** (1:1)
   - Каждый заказ имеет одно отслеживание доставки
   - ON DELETE: CASCADE

5. **DeliveryTracking → DeliveryEvents** (1:N)
   - Одно отслеживание имеет множество событий
   - ON DELETE: CASCADE

6. **Users → UserProgress** (1:1)
   - Каждый пользователь имеет один прогресс
   - ON DELETE: CASCADE

7. **Users → UserAchievements** (1:N)
   - Пользователь может иметь множество достижений
   - ON DELETE: CASCADE

8. **Achievements → UserAchievements** (1:N)
   - Достижение может быть у множества пользователей
   - ON DELETE: RESTRICT

9. **Users → UgcPosts** (1:N)
   - Пользователь может создать множество постов
   - ON DELETE: RESTRICT

10. **Products → UgcPosts** (1:N)
    - Товар может быть отмечен в множестве постов
    - ON DELETE: SET NULL (при удалении товара пост остается)

11. **UgcPosts → UgcLikes** (1:N)
    - Пост может иметь множество лайков
    - ON DELETE: CASCADE

12. **UgcPosts → UgcComments** (1:N)
    - Пост может иметь множество комментариев
    - ON DELETE: CASCADE

13. **UgcPosts → UgcTags** (1:N)
    - Пост может иметь множество тегов
    - ON DELETE: CASCADE

14. **Contests → UgcPosts** (1:N)
    - Конкурс может иметь множество записей
    - ON DELETE: SET NULL

---

## 2. СЛОВАРЬ ДАННЫХ

### Таблица: Users (Пользователи)

**Описание**: Хранит информацию о пользователях системы. Наследуется от IdentityUser.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | nvarchar(450) | PK, NOT NULL | Уникальный идентификатор пользователя (GUID) |
| Email | nvarchar(256) | UNIQUE, NOT NULL | Email адрес пользователя (используется для входа) |
| UserName | nvarchar(256) | UNIQUE, NOT NULL | Имя пользователя (обычно совпадает с Email) |
| FirstName | nvarchar(100) | NULL | Имя пользователя |
| LastName | nvarchar(100) | NULL | Фамилия пользователя |
| CreatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата регистрации пользователя |
| LastLoginAt | datetime2 | NULL | Дата последнего входа в систему |
| IsActive | bit | NOT NULL, DEFAULT 1 | Флаг активности аккаунта (1 - активен, 0 - деактивирован) |

**Индексы**:
- PK_Users (Id)
- IX_Users_Email (Email) - уникальный индекс

**Связи**:
- 1:N с Orders (UserId)
- 1:1 с UserProgress (UserId)
- 1:N с UserAchievements (UserId)
- 1:N с UgcPosts (UserId)

---

### Таблица: Products (Товары)

**Описание**: Хранит информацию о товарах магазина (рыба и морепродукты).

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор товара |
| Name | nvarchar(200) | NOT NULL | Название товара |
| Description | nvarchar(1000) | NULL | Описание товара |
| Price | decimal(18,2) | NOT NULL, CHECK (Price >= 0) | Цена товара в рублях |
| DiscountPrice | decimal(18,2) | NULL, CHECK (DiscountPrice >= 0 AND DiscountPrice < Price) | Цена со скидкой (если есть) |
| StockQuantity | int | NOT NULL, DEFAULT 0, CHECK (StockQuantity >= 0) | Количество товара на складе |
| Category | nvarchar(50) | NULL | Категория товара (например, "Рыба свежая", "Морепродукты") |
| FishType | nvarchar(50) | NULL | Вид рыбы (например, "Лосось", "Форель", "Креветки") |
| Origin | nvarchar(50) | NULL | Происхождение товара (страна/регион) |
| ImageUrl | nvarchar(500) | NULL | URL изображения товара |
| IsAvailable | bit | NOT NULL, DEFAULT 1 | Доступность товара для заказа |
| IsExclusive | bit | NOT NULL, DEFAULT 0 | Флаг эксклюзивного товара |
| CreatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата добавления товара |
| UpdatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата последнего обновления |

**Индексы**:
- PK_Products (Id)
- IX_Products_Category (Category) - для быстрого поиска по категориям
- IX_Products_FishType (FishType) - для фильтрации по виду рыбы

**Связи**:
- 1:N с OrderItems (ProductId)
- 1:N с UgcPosts (ProductId)

**Ограничения**:
- CHECK: DiscountPrice должен быть меньше Price
- CHECK: StockQuantity не может быть отрицательным

---

### Таблица: Orders (Заказы)

**Описание**: Хранит информацию о заказах пользователей.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор заказа |
| OrderNumber | nvarchar(50) | UNIQUE, NOT NULL | Номер заказа (формат: ORD-YYYYMMDD-XXXXXXX) |
| UserId | nvarchar(450) | FK → Users.Id, NOT NULL | Идентификатор пользователя |
| TotalAmount | decimal(18,2) | NOT NULL, CHECK (TotalAmount >= 0) | Общая сумма заказа |
| DiscountAmount | decimal(18,2) | NULL, CHECK (DiscountAmount >= 0) | Сумма скидки |
| Status | int | NOT NULL, DEFAULT 0 | Статус заказа (0-Pending, 1-Confirmed, 2-Processing, 3-Shipped, 4-InTransit, 5-Delivered, 6-Cancelled) |
| PaymentStatus | int | NOT NULL, DEFAULT 0 | Статус оплаты (0-Pending, 1-Paid, 2-Failed, 3-Refunded) |
| DeliveryAddress | nvarchar(200) | NULL | Адрес доставки |
| DeliveryCity | nvarchar(100) | NULL | Город доставки |
| DeliveryPostalCode | nvarchar(20) | NULL | Почтовый индекс |
| TrackingNumber | nvarchar(50) | NULL, UNIQUE | Номер отслеживания доставки |
| CreatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата создания заказа |
| ShippedAt | datetime2 | NULL | Дата отправки заказа |
| DeliveredAt | datetime2 | NULL | Дата доставки заказа |

**Индексы**:
- PK_Orders (Id)
- IX_Orders_OrderNumber (OrderNumber) - уникальный индекс
- IX_Orders_UserId (UserId) - для быстрого поиска заказов пользователя
- IX_Orders_TrackingNumber (TrackingNumber) - для отслеживания

**Связи**:
- N:1 с Users (UserId) - ON DELETE RESTRICT
- 1:N с OrderItems (OrderId) - ON DELETE CASCADE
- 1:1 с DeliveryTracking (OrderId) - ON DELETE CASCADE

**Ограничения**:
- CHECK: TotalAmount >= 0
- CHECK: ShippedAt должен быть >= CreatedAt
- CHECK: DeliveredAt должен быть >= ShippedAt (если ShippedAt не NULL)

---

### Таблица: OrderItems (Позиции заказа)

**Описание**: Хранит информацию о товарах в заказе.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор позиции |
| OrderId | int | FK → Orders.Id, NOT NULL | Идентификатор заказа |
| ProductId | int | FK → Products.Id, NOT NULL | Идентификатор товара |
| Quantity | int | NOT NULL, CHECK (Quantity > 0) | Количество товара |
| UnitPrice | decimal(18,2) | NOT NULL, CHECK (UnitPrice >= 0) | Цена за единицу на момент заказа |
| TotalPrice | decimal(18,2) | NOT NULL, CHECK (TotalPrice = UnitPrice * Quantity) | Общая стоимость позиции |

**Индексы**:
- PK_OrderItems (Id)
- IX_OrderItems_OrderId (OrderId)
- IX_OrderItems_ProductId (ProductId)

**Связи**:
- N:1 с Orders (OrderId) - ON DELETE CASCADE
- N:1 с Products (ProductId) - ON DELETE RESTRICT

**Ограничения**:
- CHECK: Quantity > 0
- CHECK: TotalPrice = UnitPrice * Quantity

---

### Таблица: DeliveryTracking (Отслеживание доставки)

**Описание**: Хранит информацию о текущем местоположении и статусе доставки заказа.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор |
| OrderId | int | FK → Orders.Id, UNIQUE, NOT NULL | Идентификатор заказа (один к одному) |
| TrackingNumber | nvarchar(50) | NULL, UNIQUE | Номер отслеживания |
| CurrentLatitude | decimal(10,7) | NULL, CHECK (CurrentLatitude BETWEEN -90 AND 90) | Текущая широта местоположения |
| CurrentLongitude | decimal(10,7) | NULL, CHECK (CurrentLongitude BETWEEN -180 AND 180) | Текущая долгота местоположения |
| CurrentLocation | nvarchar(200) | NULL | Текстовое описание текущего местоположения |
| EstimatedDeliveryDate | datetime2 | NULL | Ожидаемая дата доставки |
| LastUpdatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата последнего обновления |

**Индексы**:
- PK_DeliveryTracking (Id)
- IX_DeliveryTracking_OrderId (OrderId) - уникальный индекс
- IX_DeliveryTracking_TrackingNumber (TrackingNumber)

**Связи**:
- 1:1 с Orders (OrderId) - ON DELETE CASCADE
- 1:N с DeliveryEvents (DeliveryTrackingId) - ON DELETE CASCADE

**Ограничения**:
- CHECK: CurrentLatitude между -90 и 90
- CHECK: CurrentLongitude между -180 и 180

---

### Таблица: DeliveryEvents (События доставки)

**Описание**: Хранит историю событий доставки заказа.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор события |
| DeliveryTrackingId | int | FK → DeliveryTracking.Id, NOT NULL | Идентификатор отслеживания |
| EventDescription | nvarchar(200) | NOT NULL | Описание события (например, "Заказ отправлен") |
| Latitude | decimal(10,7) | NULL, CHECK (Latitude BETWEEN -90 AND 90) | Широта места события |
| Longitude | decimal(10,7) | NULL, CHECK (Longitude BETWEEN -180 AND 180) | Долгота места события |
| Location | nvarchar(200) | NULL | Текстовое описание места события |
| EventDate | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата и время события |

**Индексы**:
- PK_DeliveryEvents (Id)
- IX_DeliveryEvents_DeliveryTrackingId (DeliveryTrackingId)

**Связи**:
- N:1 с DeliveryTracking (DeliveryTrackingId) - ON DELETE CASCADE

---

### Таблица: Achievements (Достижения)

**Описание**: Хранит информацию о доступных достижениях в системе геймификации.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор достижения |
| Name | nvarchar(100) | NOT NULL | Название достижения |
| Description | nvarchar(500) | NULL | Описание достижения |
| BadgeImageUrl | nvarchar(200) | NULL | URL изображения бейджа |
| Category | nvarchar(50) | NULL | Категория достижения (например, "Заказы", "UGC") |
| PointsRequired | int | NOT NULL, CHECK (PointsRequired >= 0) | Необходимое количество баллов для разблокировки |
| IsActive | bit | NOT NULL, DEFAULT 1 | Флаг активности достижения |
| CreatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата создания достижения |

**Индексы**:
- PK_Achievements (Id)

**Связи**:
- 1:N с UserAchievements (AchievementId) - ON DELETE RESTRICT

---

### Таблица: UserAchievements (Достижения пользователей)

**Описание**: Связующая таблица между пользователями и достижениями (многие ко многим).

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор |
| UserId | nvarchar(450) | FK → Users.Id, NOT NULL | Идентификатор пользователя |
| AchievementId | int | FK → Achievements.Id, NOT NULL | Идентификатор достижения |
| UnlockedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата разблокировки достижения |

**Индексы**:
- PK_UserAchievements (Id)
- IX_UserAchievements_UserId (UserId)
- IX_UserAchievements_AchievementId (AchievementId)
- UQ_UserAchievements_User_Achievement (UserId, AchievementId) - уникальный составной индекс (пользователь не может получить одно достижение дважды)

**Связи**:
- N:1 с Users (UserId) - ON DELETE CASCADE
- N:1 с Achievements (AchievementId) - ON DELETE RESTRICT

---

### Таблица: UserProgress (Прогресс пользователя)

**Описание**: Хранит информацию о прогрессе пользователя в системе геймификации.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор |
| UserId | nvarchar(450) | FK → Users.Id, UNIQUE, NOT NULL | Идентификатор пользователя (один к одному) |
| TotalPoints | int | NOT NULL, DEFAULT 0, CHECK (TotalPoints >= 0) | Общее количество накопленных баллов |
| CurrentLevel | int | NOT NULL, DEFAULT 1, CHECK (CurrentLevel >= 1) | Текущий уровень пользователя |
| PointsToNextLevel | int | NOT NULL, DEFAULT 100, CHECK (PointsToNextLevel > 0) | Баллов до следующего уровня |
| OrdersCount | int | NOT NULL, DEFAULT 0, CHECK (OrdersCount >= 0) | Количество выполненных заказов |
| TotalSpent | decimal(18,2) | NOT NULL, DEFAULT 0, CHECK (TotalSpent >= 0) | Общая сумма потраченных средств |
| LastUpdatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата последнего обновления прогресса |

**Индексы**:
- PK_UserProgress (Id)
- IX_UserProgress_UserId (UserId) - уникальный индекс

**Связи**:
- 1:1 с Users (UserId) - ON DELETE CASCADE

**Ограничения**:
- CHECK: TotalPoints >= 0
- CHECK: CurrentLevel >= 1
- CHECK: PointsToNextLevel > 0

---

### Таблица: Rewards (Награды)

**Описание**: Хранит информацию о доступных наградах в системе геймификации.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор награды |
| Name | nvarchar(100) | NOT NULL | Название награды |
| Description | nvarchar(500) | NULL | Описание награды |
| RewardType | nvarchar(50) | NOT NULL | Тип награды ("Discount", "Merch", "ExclusiveProduct") |
| DiscountPercent | decimal(5,2) | NULL, CHECK (DiscountPercent BETWEEN 0 AND 100) | Процент скидки (если тип - Discount) |
| ProductId | int | FK → Products.Id, NULL | Идентификатор товара (если тип - ExclusiveProduct) |
| PointsRequired | int | NOT NULL, CHECK (PointsRequired >= 0) | Необходимое количество баллов для получения |
| IsActive | bit | NOT NULL, DEFAULT 1 | Флаг активности награды |
| CreatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата создания награды |

**Индексы**:
- PK_Rewards (Id)
- IX_Rewards_ProductId (ProductId)

**Связи**:
- N:1 с Products (ProductId) - ON DELETE SET NULL

**Ограничения**:
- CHECK: DiscountPercent между 0 и 100 (если указан)

---

### Таблица: UgcPosts (UGC Посты)

**Описание**: Хранит информацию о пользовательских постах в галерее вкуса.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор поста |
| UserId | nvarchar(450) | FK → Users.Id, NOT NULL | Идентификатор автора поста |
| ProductId | int | FK → Products.Id, NULL | Идентификатор товара (если пост связан с товаром) |
| ContestId | int | FK → Contests.Id, NULL | Идентификатор конкурса (если пост участвует в конкурсе) |
| Caption | nvarchar(500) | NULL | Подпись к фото |
| ImageUrl | nvarchar(500) | NOT NULL | URL изображения поста |
| LikesCount | int | NOT NULL, DEFAULT 0, CHECK (LikesCount >= 0) | Количество лайков |
| CommentsCount | int | NOT NULL, DEFAULT 0, CHECK (CommentsCount >= 0) | Количество комментариев |
| IsApproved | bit | NOT NULL, DEFAULT 0 | Флаг модерации (0 - на модерации, 1 - одобрен) |
| IsContestEntry | bit | NOT NULL, DEFAULT 0 | Флаг участия в конкурсе |
| CreatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата создания поста |

**Индексы**:
- PK_UgcPosts (Id)
- IX_UgcPosts_UserId (UserId)
- IX_UgcPosts_ProductId (ProductId)
- IX_UgcPosts_ContestId (ContestId)

**Связи**:
- N:1 с Users (UserId) - ON DELETE RESTRICT
- N:1 с Products (ProductId) - ON DELETE SET NULL
- N:1 с Contests (ContestId) - ON DELETE SET NULL
- 1:N с UgcLikes (PostId) - ON DELETE CASCADE
- 1:N с UgcComments (PostId) - ON DELETE CASCADE
- 1:N с UgcTags (PostId) - ON DELETE CASCADE

---

### Таблица: UgcLikes (Лайки UGC постов)

**Описание**: Хранит информацию о лайках пользователей на постах.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор |
| UserId | nvarchar(450) | FK → Users.Id, NOT NULL | Идентификатор пользователя |
| PostId | int | FK → UgcPosts.Id, NOT NULL | Идентификатор поста |
| CreatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата постановки лайка |

**Индексы**:
- PK_UgcLikes (Id)
- UQ_UgcLikes_User_Post (UserId, PostId) - уникальный составной индекс (пользователь может поставить лайк только один раз)

**Связи**:
- N:1 с Users (UserId) - ON DELETE RESTRICT
- N:1 с UgcPosts (PostId) - ON DELETE CASCADE

---

### Таблица: UgcComments (Комментарии UGC постов)

**Описание**: Хранит комментарии пользователей к постам.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор комментария |
| UserId | nvarchar(450) | FK → Users.Id, NOT NULL | Идентификатор автора комментария |
| PostId | int | FK → UgcPosts.Id, NOT NULL | Идентификатор поста |
| Text | nvarchar(1000) | NOT NULL | Текст комментария |
| CreatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата создания комментария |

**Индексы**:
- PK_UgcComments (Id)
- IX_UgcComments_PostId (PostId)
- IX_UgcComments_UserId (UserId)

**Связи**:
- N:1 с Users (UserId) - ON DELETE RESTRICT
- N:1 с UgcPosts (PostId) - ON DELETE CASCADE

---

### Таблица: UgcTags (Теги UGC постов)

**Описание**: Хранит теги, связанные с постами.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор тега |
| PostId | int | FK → UgcPosts.Id, NOT NULL | Идентификатор поста |
| TagName | nvarchar(50) | NOT NULL | Название тега |

**Индексы**:
- PK_UgcTags (Id)
- IX_UgcTags_PostId (PostId)

**Связи**:
- N:1 с UgcPosts (PostId) - ON DELETE CASCADE

---

### Таблица: Contests (Конкурсы)

**Описание**: Хранит информацию о конкурсах в галерее вкуса.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор конкурса |
| Title | nvarchar(200) | NOT NULL | Название конкурса |
| Description | nvarchar(2000) | NULL | Описание конкурса |
| StartDate | datetime2 | NOT NULL | Дата начала конкурса |
| EndDate | datetime2 | NOT NULL, CHECK (EndDate > StartDate) | Дата окончания конкурса |
| PrizeDescription | nvarchar(500) | NULL | Описание призов |
| IsActive | bit | NOT NULL, DEFAULT 1 | Флаг активности конкурса |
| CreatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата создания конкурса |

**Индексы**:
- PK_Contests (Id)

**Связи**:
- 1:N с UgcPosts (ContestId) - ON DELETE SET NULL

**Ограничения**:
- CHECK: EndDate > StartDate

---

### Таблица: Reports (Отчеты)

**Описание**: Хранит сгенерированные отчеты системы.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор отчета |
| ReportType | int | NOT NULL | Тип отчета (0-Sales, 1-Traffic, 2-Conversion, 3-Financial, 4-Gamification, 5-UGC, 6-Logistics) |
| Period | int | NOT NULL | Период отчета (0-Daily, 1-Weekly, 2-Monthly) |
| ReportDate | datetime2 | NOT NULL | Дата отчета |
| DataJson | nvarchar(max) | NULL | Данные отчета в формате JSON |
| PdfUrl | nvarchar(500) | NULL | URL PDF файла отчета |
| ExcelUrl | nvarchar(500) | NULL | URL Excel файла отчета |
| GeneratedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата и время генерации отчета |

**Индексы**:
- PK_Reports (Id)
- IX_Reports_ReportType_ReportDate (ReportType, ReportDate)

---

### Таблица: ReportSubscriptions (Подписки на отчеты)

**Описание**: Хранит информацию о подписках администраторов на автоматические отчеты.

| Поле | Тип данных | Ограничения | Описание |
|------|------------|-------------|----------|
| Id | int | PK, IDENTITY(1,1), NOT NULL | Уникальный идентификатор подписки |
| Email | nvarchar(200) | NOT NULL | Email адрес получателя отчета |
| ReportType | int | NOT NULL | Тип отчета для подписки |
| Period | int | NOT NULL | Периодичность отправки отчета |
| IsActive | bit | NOT NULL, DEFAULT 1 | Флаг активности подписки |
| CreatedAt | datetime2 | NOT NULL, DEFAULT GETUTCDATE() | Дата создания подписки |

**Индексы**:
- PK_ReportSubscriptions (Id)
- IX_ReportSubscriptions_Email_ReportType (Email, ReportType)

---

## 3. НОРМАЛИЗАЦИЯ БАЗЫ ДАННЫХ

### Первая нормальная форма (1NF)

**Требования**: Каждая таблица должна содержать только атомарные (неделимые) значения, не должно быть повторяющихся групп.

**Проверка**:
- ✅ Все поля содержат атомарные значения
- ✅ Нет повторяющихся групп данных
- ✅ Каждая строка уникальна

**Пример**: Таблица `Products` - каждое поле содержит одно значение (название, цена, категория и т.д.)

### Вторая нормальная форма (2NF)

**Требования**: Таблица должна быть в 1NF, и все неключевые атрибуты должны полностью зависеть от первичного ключа.

**Проверка**:
- ✅ Все таблицы находятся в 1NF
- ✅ В таблице `OrderItems` все поля зависят от полного составного ключа (OrderId, ProductId), но используется суррогатный ключ Id
- ✅ В таблице `UserAchievements` все поля зависят от полного ключа (UserId, AchievementId)

**Пример**: Таблица `OrderItems` - поля Quantity, UnitPrice, TotalPrice зависят от комбинации OrderId и ProductId, что обеспечивает правильность данных.

### Третья нормальная форма (3NF)

**Требования**: Таблица должна быть в 2NF, и не должно быть транзитивных зависимостей (неключевые атрибуты не должны зависеть от других неключевых атрибутов).

**Проверка**:
- ✅ Все таблицы находятся в 2NF
- ✅ Нет транзитивных зависимостей
- ✅ Все неключевые поля зависят только от первичного ключа

**Примеры нормализации**:

1. **Таблица Orders**: 
   - Все поля зависят только от Id (первичного ключа)
   - UserId является внешним ключом, но не создает транзитивной зависимости
   - ✅ В 3NF

2. **Таблица Products**:
   - Все поля зависят только от Id
   - Category и FishType являются справочными данными, но не создают транзитивной зависимости
   - ✅ В 3NF

3. **Таблица OrderItems**:
   - TotalPrice = UnitPrice * Quantity (вычисляемое поле)
   - Это бизнес-правило, а не транзитивная зависимость
   - ✅ В 3NF

### Обеспечение ссылочной целостности

**Первичные ключи (Primary Keys)**:
- Все таблицы имеют первичные ключи
- Используются суррогатные ключи (Id) для большинства таблиц
- Составные уникальные индексы для связующих таблиц (UserAchievements, UgcLikes)

**Внешние ключи (Foreign Keys)**:
- Все внешние ключи определены с соответствующими ограничениями ON DELETE:
  - **RESTRICT**: Нельзя удалить родительскую запись, если есть дочерние (Users, Products, Achievements)
  - **CASCADE**: При удалении родительской записи удаляются дочерние (Orders → OrderItems, UgcPosts → UgcLikes/Comments)
  - **SET NULL**: При удалении родительской записи дочерние получают NULL (Products → UgcPosts)

**Ограничения целостности**:
- CHECK ограничения для проверки значений (цены >= 0, координаты в допустимых диапазонах)
- UNIQUE ограничения для уникальных полей (Email, OrderNumber, TrackingNumber)
- NOT NULL для обязательных полей
- DEFAULT значения для полей с датами и счетчиками

---

## 4. ОПИСАНИЕ ТИПОВ ДАННЫХ

### Числовые типы

- **int**: Целые числа от -2,147,483,648 до 2,147,483,647
  - Используется для: Id, Quantity, Count, Level, Points
  - Пример: `StockQuantity int NOT NULL`

- **decimal(p,s)**: Точные числовые значения с фиксированной точностью
  - **decimal(18,2)**: Для денежных сумм (18 цифр, 2 после запятой)
    - Используется для: Price, TotalAmount, DiscountAmount
  - **decimal(10,7)**: Для географических координат (10 цифр, 7 после запятой)
    - Используется для: Latitude, Longitude
  - **decimal(5,2)**: Для процентов (5 цифр, 2 после запятой)
    - Используется для: DiscountPercent

- **bit**: Булево значение (0 или 1)
  - Используется для: IsActive, IsAvailable, IsApproved, IsExclusive
  - Пример: `IsActive bit NOT NULL DEFAULT 1`

### Строковые типы

- **nvarchar(n)**: Строки переменной длины в Unicode
  - **nvarchar(50)**: Короткие строки (категории, типы, коды)
  - **nvarchar(100)**: Средние строки (имена, названия)
  - **nvarchar(200)**: Длинные строки (адреса, описания)
  - **nvarchar(500)**: Очень длинные строки (URL, описания)
  - **nvarchar(1000)**: Текст (комментарии, описания товаров)
  - **nvarchar(max)**: Неограниченный текст (JSON данные)
  - **nvarchar(450)**: Для внешних ключей к Identity (GUID в строковом формате)

### Типы дат и времени

- **datetime2**: Дата и время с высокой точностью
  - Используется для: CreatedAt, UpdatedAt, EventDate, ReportDate
  - По умолчанию: GETUTCDATE() (UTC время)
  - Пример: `CreatedAt datetime2 NOT NULL DEFAULT GETUTCDATE()`

### Перечисления (Enums)

Используются целочисленные константы для представления перечислений:

- **OrderStatus**: 0-Pending, 1-Confirmed, 2-Processing, 3-Shipped, 4-InTransit, 5-Delivered, 6-Cancelled
- **PaymentStatus**: 0-Pending, 1-Paid, 2-Failed, 3-Refunded
- **ReportType**: 0-Sales, 1-Traffic, 2-Conversion, 3-Financial, 4-Gamification, 5-UGC, 6-Logistics
- **ReportPeriod**: 0-Daily, 1-Weekly, 2-Monthly

---

## 5. ИНДЕКСЫ И ОПТИМИЗАЦИЯ

### Первичные индексы (Primary Keys)
- Все таблицы имеют кластеризованный первичный индекс на поле Id

### Внешние ключи (Foreign Keys)
- Все внешние ключи автоматически индексируются для быстрого поиска связей

### Дополнительные индексы для оптимизации

1. **Products**:
   - `IX_Products_Category` - для быстрого поиска по категориям
   - `IX_Products_FishType` - для фильтрации по виду рыбы

2. **Orders**:
   - `IX_Orders_UserId` - для быстрого поиска заказов пользователя
   - `IX_Orders_TrackingNumber` - для поиска по номеру отслеживания
   - `UQ_Orders_OrderNumber` - уникальный индекс для номера заказа

3. **UgcPosts**:
   - `IX_UgcPosts_UserId` - для поиска постов пользователя
   - `IX_UgcPosts_ProductId` - для поиска постов по товару
   - `IX_UgcPosts_ContestId` - для поиска записей конкурса

4. **Reports**:
   - `IX_Reports_ReportType_ReportDate` - составной индекс для быстрого поиска отчетов

---

## 6. ОГРАНИЧЕНИЯ И ПРАВИЛА БИЗНЕС-ЛОГИКИ

### Проверочные ограничения (CHECK Constraints)

1. **Products**:
   - `Price >= 0` - цена не может быть отрицательной
   - `DiscountPrice < Price` - цена со скидкой должна быть меньше обычной
   - `StockQuantity >= 0` - количество на складе не может быть отрицательным

2. **Orders**:
   - `TotalAmount >= 0` - сумма заказа не может быть отрицательной
   - `ShippedAt >= CreatedAt` - дата отправки не может быть раньше создания
   - `DeliveredAt >= ShippedAt` - дата доставки не может быть раньше отправки

3. **OrderItems**:
   - `Quantity > 0` - количество должно быть положительным
   - `TotalPrice = UnitPrice * Quantity` - проверка правильности расчета

4. **DeliveryTracking**:
   - `CurrentLatitude BETWEEN -90 AND 90` - валидный диапазон широты
   - `CurrentLongitude BETWEEN -180 AND 180` - валидный диапазон долготы

5. **UserProgress**:
   - `TotalPoints >= 0` - баллы не могут быть отрицательными
   - `CurrentLevel >= 1` - уровень должен быть минимум 1
   - `PointsToNextLevel > 0` - баллы до следующего уровня должны быть положительными

6. **Rewards**:
   - `DiscountPercent BETWEEN 0 AND 100` - процент скидки от 0 до 100

7. **Contests**:
   - `EndDate > StartDate` - дата окончания должна быть позже даты начала

### Уникальные ограничения (UNIQUE Constraints)

1. **Users.Email** - уникальный email для каждого пользователя
2. **Users.UserName** - уникальное имя пользователя
3. **Orders.OrderNumber** - уникальный номер заказа
4. **Orders.TrackingNumber** - уникальный номер отслеживания
5. **UserProgress.UserId** - один прогресс на пользователя
6. **DeliveryTracking.OrderId** - одно отслеживание на заказ
7. **UserAchievements (UserId, AchievementId)** - пользователь не может получить одно достижение дважды
8. **UgcLikes (UserId, PostId)** - пользователь может поставить лайк только один раз

### Ограничения NOT NULL

Обязательные поля (NOT NULL) определены для:
- Всех первичных ключей
- Всех внешних ключей (кроме опциональных)
- Критически важных полей (Email, Name, Price, Status и т.д.)

### Значения по умолчанию (DEFAULT)

- **Даты**: `GETUTCDATE()` для полей CreatedAt, UpdatedAt
- **Счетчики**: `0` для LikesCount, CommentsCount, TotalPoints
- **Флаги**: `1` (true) для IsActive, IsAvailable; `0` (false) для IsApproved, IsExclusive
- **Статусы**: `0` для OrderStatus (Pending), PaymentStatus (Pending)

---

## 7. КОММЕНТАРИИ К НЕОДНОЗНАЧНЫМ ПОЛЯМ

### OrderItems.UnitPrice vs Products.Price

**UnitPrice**: Цена товара на момент оформления заказа. Сохраняется для истории, так как цена товара может измениться.

**Price**: Текущая цена товара в каталоге. Может изменяться администратором.

**Обоснование**: Это позволяет сохранить историческую информацию о том, по какой цене был куплен товар, даже если цена изменилась.

### OrderItems.TotalPrice

**Вычисляемое поле**: TotalPrice = UnitPrice * Quantity

**Обоснование**: Хранится для оптимизации запросов и обеспечения целостности данных. Можно было бы вычислять на лету, но хранение позволяет:
- Быстро получать итоговую сумму заказа
- Проверять правильность расчетов через CHECK ограничение
- Сохранять историю даже при изменении логики расчета

### DeliveryTracking.CurrentLatitude/Longitude vs DeliveryEvents.Latitude/Longitude

**CurrentLatitude/Longitude**: Текущее местоположение груза (обновляется при каждом событии).

**Latitude/Longitude в DeliveryEvents**: Исторические координаты каждого события доставки.

**Обоснование**: Позволяет отслеживать как текущее местоположение, так и полную историю перемещений.

### UgcPosts.IsApproved

**Значение**: 0 - на модерации, 1 - одобрен и виден всем

**Обоснование**: Все пользовательские посты требуют модерации перед публикацией для контроля качества контента.

### UserProgress.PointsToNextLevel

**Значение**: Количество баллов, необходимое для достижения следующего уровня

**Обоснование**: Хранится для удобства расчета прогресс-бара. Может вычисляться динамически, но хранение упрощает запросы.

### Rewards.RewardType

**Возможные значения**: "Discount", "Merch", "ExclusiveProduct"

**Обоснование**: Определяет тип награды и какие дополнительные поля использовать:
- "Discount" → используется DiscountPercent
- "ExclusiveProduct" → используется ProductId
- "Merch" → используется только описание

### Reports.DataJson

**Тип**: nvarchar(max)

**Содержимое**: JSON строка с данными отчета

**Обоснование**: Позволяет хранить структурированные данные отчета в гибком формате. Альтернатива - отдельные таблицы для каждого типа отчета, но JSON проще для различных типов отчетов.

---

## 8. ОТВЕТЫ НА КОНТРОЛЬНЫЕ ВОПРОСЫ

### Вопрос 1: Что такое нормализация базы данных и зачем она нужна?

**Ответ**: Нормализация базы данных - это процесс организации данных в базе для уменьшения избыточности и улучшения целостности данных. 

**Преимущества**:
- Устранение дублирования данных
- Упрощение обновления данных (изменение в одном месте)
- Снижение риска ошибок и противоречий
- Оптимизация использования дискового пространства
- Упрощение структуры базы данных

В нашей системе база данных нормализована до 3NF, что обеспечивает:
- Отсутствие избыточности (данные пользователя хранятся только в таблице Users)
- Целостность данных (изменение цены товара не влияет на исторические заказы)
- Гибкость изменений (можно изменить структуру одной таблицы без влияния на другие)

### Вопрос 2: Что такое первичный ключ и чем он отличается от уникального ключа?

**Ответ**: 

**Первичный ключ (Primary Key)**:
- Уникально идентифицирует каждую строку в таблице
- Не может быть NULL
- В таблице может быть только один первичный ключ
- Автоматически создает кластеризованный индекс
- Пример: `Id int PRIMARY KEY` в таблице Products

**Уникальный ключ (Unique Key)**:
- Обеспечивает уникальность значений в столбце(ах)
- Может быть NULL (но только один NULL на столбец)
- В таблице может быть несколько уникальных ключей
- Создает некластеризованный индекс
- Пример: `Email nvarchar(256) UNIQUE` в таблице Users

**В нашей системе**:
- Первичные ключи: Id во всех таблицах
- Уникальные ключи: Email, OrderNumber, TrackingNumber

### Вопрос 3: Что такое внешний ключ и какие ограничения он обеспечивает?

**Ответ**: 

**Внешний ключ (Foreign Key)** - это поле или набор полей в таблице, которые ссылаются на первичный ключ другой таблицы.

**Обеспечиваемые ограничения**:
1. **Ссылочная целостность**: Нельзя создать запись с несуществующим значением внешнего ключа
2. **Защита от удаления**: Нельзя удалить родительскую запись, если на нее ссылаются дочерние (при ON DELETE RESTRICT)
3. **Каскадное удаление**: При удалении родительской записи автоматически удаляются дочерние (при ON DELETE CASCADE)
4. **Установка NULL**: При удалении родительской записи дочерние получают NULL (при ON DELETE SET NULL)

**В нашей системе**:
- `Orders.UserId → Users.Id` с ON DELETE RESTRICT (нельзя удалить пользователя с заказами)
- `OrderItems.OrderId → Orders.Id` с ON DELETE CASCADE (при удалении заказа удаляются позиции)
- `UgcPosts.ProductId → Products.Id` с ON DELETE SET NULL (при удалении товара пост остается)

### Вопрос 4: Какие типы данных используются в базе и почему?

**Ответ**:

1. **int** - для идентификаторов и счетчиков
   - Преимущества: Компактный, быстрый для индексации
   - Использование: Id, Quantity, Count

2. **decimal(18,2)** - для денежных сумм
   - Преимущества: Точность без ошибок округления (важно для финансов)
   - Использование: Price, TotalAmount

3. **nvarchar(n)** - для текстовых данных
   - Преимущества: Поддержка Unicode, переменная длина (экономия места)
   - Использование: Name, Description, Email

4. **datetime2** - для дат и времени
   - Преимущества: Высокая точность, поддержка UTC
   - Использование: CreatedAt, EventDate

5. **bit** - для булевых значений
   - Преимущества: Минимальный размер (1 байт)
   - Использование: IsActive, IsAvailable

### Вопрос 5: Что такое индексы и зачем они нужны?

**Ответ**: 

**Индекс** - это структура данных, которая ускоряет поиск данных в таблице.

**Типы индексов в нашей системе**:
1. **Кластеризованный индекс** (Primary Key): Физически упорядочивает данные в таблице
2. **Некластеризованный индекс**: Создает отдельную структуру для быстрого поиска

**Преимущества**:
- Ускорение SELECT запросов
- Ускорение JOIN операций
- Обеспечение уникальности (уникальные индексы)

**Недостатки**:
- Замедление INSERT/UPDATE/DELETE операций
- Дополнительное использование дискового пространства

**В нашей системе индексы созданы для**:
- Внешних ключей (для быстрых JOIN)
- Часто используемых полей поиска (Category, FishType, UserId)
- Уникальных полей (Email, OrderNumber)

---

## ЗАКЛЮЧЕНИЕ

База данных системы "Дельта" спроектирована в соответствии с требованиями третьей нормальной формы (3NF) с обеспечением ссылочной целостности. 

**Основные достижения**:
- ✅ Полная нормализация до 3NF
- ✅ Обеспечение ссылочной целостности через внешние ключи
- ✅ Оптимизация через индексы
- ✅ Защита данных через CHECK ограничения
- ✅ Гибкость через правильный выбор типов данных
- ✅ Масштабируемость через правильную структуру

База данных готова к использованию в продакшене и может быть легко расширена новыми функциями без нарушения существующей структуры.


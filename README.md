# Дельта - Информационная система рыбного магазина

Полнофункциональная информационная система для рыбного магазина "Дельта" с геймификацией, UGC-платформой и автоматической отчетностью.

## Основные возможности

### 1. Основной функционал магазина
- ✅ Каталог товаров с фильтрами и поиском
- ✅ Корзина и оформление заказа
- ✅ Личный кабинет пользователя
- ✅ Доставка по России с отслеживанием груза на карте
- ✅ Система оплаты и уведомлений (email, SMS)

### 2. Геймификация "Рыбный квест"
- ✅ Система достижений и бейджей
- ✅ Прогресс-бар в личном кабинете
- ✅ Награды: скидки, мерч, эксклюзивные товары
- ✅ Уведомления о получении достижений

### 3. UGC-платформа "Галерея вкуса"
- ✅ Лента пользовательских фото блюд
- ✅ Загрузка фото с отзывов
- ✅ Лайки, комментарии, теги товаров
- ✅ Конкурсы с призами

### 4. Автоматическая отчетность для админа
- ✅ Дашборд с ключевыми метриками (продажи, трафик, конверсия)
- ✅ Ежедневные/еженедельные отчеты на email в PDF/Excel
- ✅ Финансовая аналитика (выручка, средний чек, прибыль)
- ✅ Отчеты по геймификации (топ-10 активных пользователей)
- ✅ UGC-аналитика (популярные фото, вовлеченность)
- ✅ Логистические отчеты (эффективность доставки)

### 5. Административная панель
- ✅ Управление товарами, заказами, доставкой
- ✅ Модерация контента и конкурсов
- ✅ Управление достижениями и наградами
- ✅ Настройка автоматических отчетов

### 6. Информационные разделы
- ✅ "О компании", "Команда", блог, акции
- ✅ Галерея качества и сертификаты

## Технологический стек

### Backend
- ASP.NET Core 10.0
- Entity Framework Core
- SQL Server / LocalDB
- JWT Authentication
- MailKit (Email)
- Swagger/OpenAPI

### Frontend
- React 19
- React Router
- TanStack Query (React Query)
- Axios
- Vite

## Установка и запуск

### Требования
- .NET 10.0 SDK
- Node.js 18+ и npm
- SQL Server или LocalDB

### Backend

1. Перейдите в папку `prob.var.Server`
2. Обновите строку подключения в `appsettings.json` (если нужно):
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=DeltaFishStore;Trusted_Connection=True;MultipleActiveResultSets=true"
  }
}
```

3. Запустите проект:
```bash
dotnet run
```

**Важно:** База данных и тестовые данные создаются автоматически при первом запуске!

Backend будет доступен на `https://localhost:7168`

### Frontend

1. Перейдите в папку `prob.var.client`
2. Установите зависимости:
```bash
npm install
```

3. Запустите dev-сервер:
```bash
npm run dev
```

Приложение будет доступно по адресу `https://localhost:62602` или `http://localhost:5173`

## Тестовые учетные записи

После первого запуска в базе данных автоматически создаются:

### Администратор
- **Email:** admin@delta.ru
- **Пароль:** Admin123!

### Пользователь
- **Email:** user@delta.ru
- **Пароль:** User123!

Подробные инструкции по тестированию см. в файле [TESTING.md](TESTING.md)

## Настройка

### Email уведомления

Настройте SMTP в `appsettings.json`:
```json
{
  "EmailSettings": {
    "SmtpServer": "smtp.gmail.com",
    "SmtpPort": 587,
    "SenderEmail": "noreply@deltafishstore.ru",
    "SenderName": "Дельта - Рыбный магазин"
  }
}
```

### SMS уведомления

Настройте SMS-провайдера в `appsettings.json`:
```json
{
  "SmsSettings": {
    "Provider": "SmsRu",
    "ApiKey": "your-api-key"
  }
}
```

### JWT настройки

Настройте JWT в `appsettings.json`:
```json
{
  "JwtSettings": {
    "SecretKey": "your-secret-key-at-least-32-characters-long",
    "Issuer": "DeltaFishStore",
    "Audience": "DeltaFishStoreUsers",
    "ExpirationMinutes": 1440
  }
}
```

## API Endpoints

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход

### Товары
- `GET /api/products` - Список товаров (с фильтрами)
- `GET /api/products/{id}` - Детали товара
- `GET /api/products/categories` - Список категорий
- `GET /api/products/fish-types` - Список видов рыбы

### Заказы
- `GET /api/orders` - Список заказов пользователя
- `GET /api/orders/{id}` - Детали заказа
- `POST /api/orders` - Создать заказ
- `POST /api/orders/{id}/payment` - Оплата заказа

### Доставка
- `GET /api/delivery/track/{orderId}` - Отслеживание доставки
- `GET /api/delivery/tracking-number/{trackingNumber}` - Отслеживание по номеру

### Геймификация
- `GET /api/gamification/progress` - Прогресс пользователя
- `GET /api/gamification/achievements` - Достижения пользователя
- `GET /api/gamification/achievements/available` - Доступные достижения
- `GET /api/gamification/rewards` - Награды
- `POST /api/gamification/check-achievements` - Проверка и разблокировка достижений

### UGC
- `GET /api/ugc/posts` - Лента постов
- `GET /api/ugc/posts/{id}` - Детали поста
- `POST /api/ugc/posts` - Создать пост
- `POST /api/ugc/posts/{id}/like` - Лайк/анлайк
- `POST /api/ugc/posts/{id}/comments` - Добавить комментарий
- `GET /api/ugc/contests` - Список конкурсов

### Отчеты (только для админов)
- `GET /api/reports/dashboard` - Дашборд с метриками
- `GET /api/reports/sales` - Отчет по продажам
- `GET /api/reports/gamification` - Отчет по геймификации
- `GET /api/reports/ugc` - Отчет по UGC

## Структура проекта

```
prob.var/
├── prob.var.Server/          # Backend (ASP.NET Core)
│   ├── Controllers/          # API контроллеры
│   ├── Models/               # Модели данных
│   ├── Data/                 # DbContext
│   ├── Services/             # Сервисы (уведомления и т.д.)
│   └── Program.cs            # Точка входа
│
└── prob.var.client/           # Frontend (React)
    ├── src/
    │   ├── components/       # React компоненты
    │   ├── pages/            # Страницы приложения
    │   ├── contexts/         # React контексты
    │   ├── api/              # API клиент
    │   └── App.jsx           # Главный компонент
    └── package.json
```

## Разработка

### Добавление новых функций

1. Создайте модель в `prob.var.Server/Models/`
2. Добавьте DbSet в `ApplicationDbContext`
3. Создайте миграцию: `dotnet ef migrations add MigrationName`
4. Примените миграцию: `dotnet ef database update`
5. Создайте контроллер в `prob.var.Server/Controllers/`
6. Создайте React компоненты в `prob.var.client/src/pages/`

## Лицензия

Проект создан для демонстрационных целей.


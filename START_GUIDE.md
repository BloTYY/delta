# Руководство по запуску проекта "Дельта"

## Важно! Порядок запуска

### 1. Сначала запустите Backend

```bash
cd prob.var.Server
dotnet run
```

**Дождитесь сообщения:**
```
Now listening on: http://localhost:5260
Now listening on: https://localhost:7168
```

### 2. Затем запустите Frontend

В **новом** терминале:

```bash
cd prob.var.client
npm install  # если еще не установлены зависимости
npm run dev
```

Frontend будет доступен на `http://localhost:5173`

## Решение проблем

### Ошибка "ECONNREFUSED" или "proxy error"

Это означает, что **backend не запущен** или запущен на другом порту.

**Решение:**
1. Убедитесь, что backend запущен и слушает на порту `5260` (HTTP) или `7168` (HTTPS)
2. Проверьте, что в `vite.config.js` указан правильный порт:
   ```js
   target: 'http://localhost:5260'
   ```
3. Если backend запущен на другом порту, обновите `vite.config.js`

### Проверка портов

**Backend должен быть доступен на:**
- HTTP: `http://localhost:5260`
- HTTPS: `https://localhost:7168`

**Frontend будет на:**
- `http://localhost:5173`

### Если порты заняты

1. Измените порт в `launchSettings.json` (для backend)
2. Измените порт в `vite.config.js` (для frontend)
3. Обновите `target` в прокси настройках

## Быстрый старт

```bash
# Терминал 1 - Backend
cd prob.var.Server
dotnet run

# Терминал 2 - Frontend (после запуска backend)
cd prob.var.client
npm run dev
```

## Проверка работы

1. Откройте браузер: `http://localhost:5173`
2. Откройте DevTools (F12) → Console
3. Не должно быть ошибок подключения
4. Страницы должны загружаться с данными

## Тестовые учетные записи

После первого запуска backend автоматически создаст:

- **Админ:** `admin@delta.ru` / `Admin123!`
- **Пользователь:** `user@delta.ru` / `User123!`


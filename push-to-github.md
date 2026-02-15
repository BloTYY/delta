# Отправка проекта в GitHub (BloTYY/delta)

Откройте **PowerShell** или **cmd** в папке проекта (корень решения, где лежат `prob.var.Server` и `prob.var.client`).

Выполните по порядку:

```bash
# 1. Инициализация репозитория (если ещё не сделано)
git init

# 2. Подключение удалённого репозитория
git remote add origin https://github.com/BloTYY/delta.git

# 3. Добавить все файлы
git add .

# 4. Первый коммит
git commit -m "Initial commit: Дельта — интернет-магазин, Firebase, React, ASP.NET"

# 5. Ветка main и отправка (репозиторий пустой)
git branch -M main
git push -u origin main
```

Если `git init` уже делали и remote `origin` уже есть:

```bash
git remote set-url origin https://github.com/BloTYY/delta.git
git add .
git commit -m "Initial commit: Дельта"
git branch -M main
git push -u origin main
```

При `git push` может потребоваться авторизация (логин/пароль или токен GitHub). Если используете 2FA — нужен [Personal Access Token](https://github.com/settings/tokens) вместо пароля.

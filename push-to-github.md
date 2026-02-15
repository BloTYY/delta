# Отправка проекта в GitHub (BloTYY/delta)

Откройте **PowerShell** или **cmd** в папке проекта (корень решения, где лежат `prob.var.Server` и `prob.var.client`).

Выполните по порядку:

```bash
git init
git remote add origin https://github.com/BloTYY/delta.git
git add .
git commit -m "Initial commit: Дельта — интернет-магазин"
git branch -M main
git push -u origin main
```

- URL с `.git` в конце — рекомендуемый формат для Git.
- При `git push` потребуется авторизация (логин + пароль или [Personal Access Token](https://github.com/settings/tokens) при 2FA).

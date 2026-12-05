# HIGH HEELS CLUB — Telegram Mini App

Vite/React-приложение с serverless API для тестового деплоя на Vercel и запуска внутри Telegram Mini Apps.

## Локальный запуск

Требуется Node.js 22+.

```bash
npm install
npm run dev
```

Приложение будет доступно на `http://localhost:3000`.

Полезные проверки:

```bash
npm run lint
npm test
npm run build
```

## Деплой на Vercel

1. Загрузите проект в GitHub-репозиторий:

   ```bash
   git init
   git add .
   git commit -m "Prepare High Heels Club for Vercel"
   git branch -M main
   git remote add origin https://github.com/tunngle1/highheels.git
   git push -u origin main
   ```

2. Откройте [Vercel](https://vercel.com/new) и импортируйте репозиторий `tunngle1/highheels`.
3. Vercel автоматически определит Vite. В проекте уже есть `vercel.json`:
   - build command: `npm run build`
   - output directory: `dist`
   - API: serverless catch-all function в `api/[...path].ts`
4. В настройках проекта Vercel добавьте переменные окружения:
   - `SESSION_SECRET` — случайная строка минимум 32 символа;
   - `CURATOR_ACCESS_CODE` — код куратора, если хотите запретить первичную настройку кода из интерфейса.
5. Нажмите Deploy.
6. После деплоя проверьте:
   - `https://<ваш-проект>.vercel.app` — приложение;
   - `https://<ваш-проект>.vercel.app/api/health` — должно вернуть `{"ok":true}`.

## Подключение к Telegram для теста

Самый быстрый вариант — кнопка меню бота:

1. Откройте `@BotFather` в Telegram.
2. Выберите нужного бота или создайте нового через `/newbot`.
3. Выполните `/setmenubutton` либо откройте `Bot Settings → Menu Button`.
4. Укажите:
   - текст кнопки, например `Открыть клуб`;
   - URL деплоя `https://<ваш-проект>.vercel.app`.
5. Откройте чат с ботом и запустите приложение через кнопку меню.

Для полноценного Main Mini App можно дополнительно настроить его в `@BotFather` через `Bot Settings → Configure Mini App`.

## Важное ограничение тестового деплоя

Serverless API на Vercel использует `/tmp` для JSON-хранилища. Этого достаточно для быстрого теста интерфейса и Telegram Mini App, но данные участниц и хеш кода куратора могут пропадать после cold start или масштабирования. Для production нужно подключить постоянную базу данных и хранить `SESSION_SECRET` в переменных окружения.

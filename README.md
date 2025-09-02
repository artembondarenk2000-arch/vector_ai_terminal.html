# Vector AI (React + Vite + Tailwind)

Готово к деплою на GitHub Pages.

## Локальный запуск
```bash
npm i
npm run dev
```

Открой http://localhost:5173

## Prod сборка
```bash
npm run build
npm run preview
```

## GitHub Pages
1. В `vite.config.js` поменяй `base` на `/<имя_репозитория>/`.
2. Запушь в GitHub. В репозитории:
   - Settings → Pages → Build and deployment
   - Source: Deploy from a branch, Branch: gh-pages (или используй Actions).
3. SPA-роутинг работает за счёт `public/404.html`.

## Ключи/безопасность
- Finnhub токен вводится в UI — он публичен на клиенте.
- Ably ключ не коммитим: вводи в UI или через .env только для DEV (`VITE_ABLY_KEY`).

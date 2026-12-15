# PC Games Catalogue — INFT 3102 Assignment 3

A catalogue of 300 PC games. The content lives in Strapi 5 (`cms/`), the live player
counts come from `playercount`, an Express service in `services/playercount/`, and the
Next.js 16 front end reaches both only through `data/`.

Setup: **`seed-tools/START-HERE.md`**. Design, route map and measurements: **`ARCHITECTURE.md`**.

```powershell
npm ci
docker compose up -d --build
docker compose exec strapi strapi import --file seed/a2-content.tar.gz --force
docker compose restart strapi
npm run build
npm start
```

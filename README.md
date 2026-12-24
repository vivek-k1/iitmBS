# IITMBS

A study companion for the IIT Madras BS in Data Science and Applications.

This repository is the **Next.js** app (static export). The old multi-page HTML site has been replaced.

## Local run

```bash
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
npm run build
```

The static site is written to `out/`. Production is served at `https://iitmbs.co.in/`, so `BASE_PATH` stays empty.

## Verify

```bash
npm run verify
```

The browser sync tests build a temporary preview and use simulated accounts and a mock backend.

```bash
npx playwright-cli install-browser chromium
npm run test:sync
```

## Notes

- Public Supabase values go in `.env` (see `.env.example`). Never commit `.env`.
- Course data lives in `data/`.
- Supabase SQL is in `supabase/migrations/`.

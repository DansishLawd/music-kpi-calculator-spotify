# Music KPI Calculator

A simple React + Tailwind web app to calculate common music KPIs and now **import Spotify for Artists CSV** (Streams & Saves).

## Quick start
```bash
npm install
npm run dev
```

## Import Spotify for Artists CSV
1) In Spotify for Artists → **Music → Songs**, pick your date range and click **Export CSV**.  
2) In the app, click **Import Spotify CSV** and choose that file.  
3) The app fills **Streams** and **Saves** automatically (Save% updates instantly).

## Deploy (GitHub + Vercel)
1) Push this folder to a GitHub repo.
2) On Vercel → New Project → Import the repo.
3) Build command: `npm run build` and Output directory: `dist/`.

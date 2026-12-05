# Offline-First Architecture — Stage 5

## Overview
Sohoj Seva (সহজ সেবা) is structured to run locally on Panchayat and Jana Seva Kendra (JSK) operator devices after the initial online load, with **zero external CDN dependencies** for UI, Bengali fonts, PDF export, or OCR worker/language assets.

## Caching & Service Worker Strategy
- **Build-Time Precache Manifest:** `sohojSevaPrecachePlugin` in `client/vite.config.js` scans `dist/` after Vite bundling and injects all built assets into `dist/sw.js` (`PRECACHE_URLS`):
  - App shell (`index.html`, `/`, `manifest.webmanifest`)
  - JS and CSS bundles
  - Bundled `@fontsource/noto-sans-bengali` WOFF2/WOFF fonts
  - PNG and SVG app icons
  - Local Tesseract.js worker (`worker.min.js`), WASM cores, and `eng.traineddata.gz` / `ben.traineddata.gz`
- **Fetch Strategy:**
  - Navigation requests: Network-first with `/index.html` cache fallback.
  - Static same-origin assets: Cache-first with network fallback.
- **Updates:** New service workers wait until the user clicks **Update Now** in the UI banner (`SKIP_WAITING`), then reload cleanly on `controllerchange`.

## Synchronization Boundaries
- **Local-Only in Stage 5:** All session data, eligibility results, document review notes, and preferences remain strictly on the local device in IndexedDB.
- **No Automatic Cloud Sync or Portal Submission:** Sohoj Seva never uploads citizen documents, OCR text, or personal records to any server or government portal.

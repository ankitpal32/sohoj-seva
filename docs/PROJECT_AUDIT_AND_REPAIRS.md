# Project Audit and Repairs — Stages 1–4

**Audit Date:** `2026-12-05`

## Summary
A code-level and build-level audit was conducted across Stages 1–4 prior to implementing Stage 5 offline persistence. All reproducible issues identified within scope were repaired and verified via automated tests, ESLint, and production build inspection.

## Identified Issues & Repairs

| ID | Severity | Affected Stage | Root Cause | Repair Implemented | Verification |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AUD-1** | High | Stage 3 (OCR) | `ocrService.js` relied on default `tesseract.js` CDN URLs (`cdn.jsdelivr.net`), causing OCR to fail offline. | Copied `worker.min.js`, LSTM/SIMD WASM cores, and `eng`/`ben` `4.0.0_best_int` `traineddata.gz` to `client/public/ocr/` and configured local paths in `ocrService.js`. | Verified assets in `dist/ocr/` and `dist/sw.js` precache list; `ocrService.test.js` passed (5/5). |
| **AUD-2** | High | Stage 1 (PWA) | Original `public/sw.js` only precached 5 static URLs, omitting Vite-hashed JS/CSS bundles, `Noto Sans Bengali` WOFF2 fonts, and OCR files. | Added `sohojSevaPrecachePlugin` in `client/vite.config.js` to inject all built `dist/` files into `dist/sw.js` (`PRECACHE_URLS`), plus `SKIP_WAITING` update prompt in `registerSW.js` and `AppLayout.jsx`. | Verified `dist/sw.js` lists all 37 built assets; `npm run build` passed. |
| **AUD-3** | Medium | Stage 1 (PWA) | `manifest.webmanifest` only referenced SVG icons, which can block Android/Chromium `beforeinstallprompt` installability. | Generated `192x192` and `512x512` PNG icons (`client/public/icons/icon-192.png`, `icon-512.png`) and added them to `manifest.webmanifest`. | Verified PNGs exist and are precached in `dist/sw.js`. |
| **AUD-4** | High | Stage 2–4 (State) | Session answers, document review OCR text, and preparation drafts were held only in React memory and lost on refresh; Dashboard and Sessions showed static `0` counts. | Implemented Dexie IndexedDB layer (`db.js`, `sessionRepository.js`) and wired `AssessmentPage`, `SessionsPage`, and `DashboardPage` to persist and restore sessions. | Verified via `sessionRepository.test.js` (7/7 tests with `fake-indexeddb`). |
| **AUD-5** | Medium | Stage 4 (Prep) | `usePreparationSession.js` had two `eslint-disable-next-line react-hooks/exhaustive-deps` suppressions for `generationNonce`. | Replaced `generationNonce` with `generatedAt` timestamp state and removed lint suppressions. | `npm run lint` passed with 0 errors and 0 warnings. |
| **AUD-6** | Low | Stage 5 (Lint) | ESLint would scan copied third-party `public/ocr/worker.min.js` unless ignored. | Added `'public/ocr'` to `ignores` in `client/eslint.config.js`. | `npm run lint` passed cleanly. |
| **AUD-7** | Low | Stage 5 (Hooks) | `useAssessmentSession.js` re-fetched a newly created session when `onSessionIdAssigned` updated `?sessionId=`. | Added guard `if (initialSessionId && restoredSession?.id === initialSessionId)` to skip redundant restore. | Verified in `useAssessmentSession.js` and full test/build pass. |
| **AUD-8** | High | Stage 5→6 (Privacy) | `getSessionDocuments` includes `extractedText` and `extractedName`, which must never enter analytics. | Added `listAnalyticsRecords()` in `sessionRepository.js` stripping all PII/OCR text/names/fileNames/edits at the storage boundary. | Verified in `insightsAggregator.test.js` (PII stripping test). |

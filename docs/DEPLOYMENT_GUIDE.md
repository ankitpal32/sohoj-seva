# Deployment Guide — Sohoj Seva (সহজ সেবা)

## Architecture Overview
- **Frontend (`client/`):** Static React + Vite PWA (`dist/`) with bundled `Noto Sans Bengali` fonts, Workbox-style `sw.js`, and local Tesseract.js OCR assets (`public/ocr/`). Can be deployed independently on any static HTTPS host (Netlify, Vercel, Cloudflare Pages, or Nginx).
- **Optional Voice Backend (`server/`):** Lightweight Express proxy (`Node.js >= 20`) for BHASHINI ASR/TTS. Required **only** if online BHASHINI voice features are enabled.

## 1. Frontend Build & Static Deployment
```bash
cd client
npm install
npm run lint
npm run test
npm run build
```
Deploy `client/dist/`.
- SPA fallback is preconfigured via `client/public/_redirects` (Netlify/Cloudflare) and `client/vercel.json` (Vercel).
- If the backend is hosted on a separate origin, set `VITE_API_BASE_URL=https://your-api-domain.com/api/voice` before building `client/`.

## 2. Optional Backend Deployment (`server/`)
```bash
cd server
npm install
cp .env.example .env
# Populate BHASHINI_USER_ID, BHASHINI_ULCA_API_KEY, BHASHINI_INFERENCE_API_KEY, and CORS_ORIGIN
npm test
npm start
```
- **Security:** Never place `BHASHINI_*` keys in `client/.env` or Vite `VITE_*` variables.
- **HTTPS Requirement:** Service Workers, `MediaRecorder` microphone access, and PWA installation require HTTPS in production (or `localhost` during local testing).

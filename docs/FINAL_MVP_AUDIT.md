# Final MVP Audit — Sohoj Seva (সহজ সেবা)

**Audit Date:** `2026-12-05`  
**Context:** Two-week solo-developer civic-tech MVP for SFIC 2026 (Eastern Region, Track A: Village & Panchayat Innovation).

## 1. Final Architecture Diagram

```mermaid
flowchart LR
  UI["React + Vite + Tailwind PWA (client/)"] --> Router["React Router (/, /new-session, /sessions, /schemes, /insights)"]
  UI --> Elig["Eligibility Engine (annapurnaYojana.v1.json)"]
  UI --> Docs["Document Intelligence (Tesseract.js eng+ben, Name Comparator, Completeness)"]
  UI --> Prep["Checklist & Draft PDF (jsPDF + Noto Sans Bengali)"]
  UI --> DB["Dexie IndexedDB (sohoj_seva_db v2)"]
  UI --> Insights["Panchayat Insights (Cohort >= 5 Suppression + CSV/PDF)"]
  UI -. "Optional Online Only" .-> Proxy["Express Voice Proxy (server/)"]
  Proxy -. "Server-Side Keys Only" .-> Bhashini["BHASHINI ULCA / Dhruva API"]
```

## 2. Main Citizen Assistance Workflow

```mermaid
flowchart TD
  S1["1. Introduction & Privacy Notice"] --> S2["2. Bilingual Intake Questions"]
  S2 --> S3["3. Preliminary Eligibility Result"]
  S3 --> S4["4. Document Upload, Local OCR & Name Comparison"]
  S4 --> S5["5. Bengali/English Checklist, Editable Draft & A4 PDF"]
  S5 --> S6["Saved in IndexedDB -> Reopen Offline / View Insights"]
```

## 3. Technology Stack Summary
- **Frontend:** React 19, Vite 6, JavaScript (ES modules), Tailwind CSS v4, React Router v7, Lucide React.
- **Offline & Storage:** Custom build-time precache Service Worker (`dist/sw.js`), Dexie v4 (`IndexedDB`), `@fontsource/noto-sans-bengali`.
- **OCR & PDF:** `tesseract.js` v6 (local worker/WASM/`eng`+`ben` traineddata), `jspdf` v3 + A4 `@media print`.
- **Optional Voice Backend:** Node.js, Express v5, CORS, dotenv, per-IP rate limiting (`server/`).
- **Testing:** Vitest + Supertest + `fake-indexeddb`.

## 4. Stage 10 Cleanup & Stabilization
- Removed unused Stage 1 `WorkflowPlaceholderPage.jsx`.
- Removed unused `vite-plugin-pwa` devDependency (`267` transitive packages cleaned).
- Added end-to-end synthetic workflow integration test (`e2eWorkflow.test.js`).

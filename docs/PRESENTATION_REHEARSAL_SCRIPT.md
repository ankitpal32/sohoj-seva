# Five-Minute Presentation Rehearsal Script & Contingency Plan

## 1. Timed Rehearsal Script (5 Minutes)

### 0:00–0:40 — Introduction & Problem
- **Speaker Notes:** *"Hello everyone. I am presenting Sohoj Seva (সহজ সেবা), an offline-first, Bengali-first help-desk assistant built for Gram Panchayat and Jana Seva Kendra operators."*
- *"In rural West Bengal, citizens often lose full days of wages making repeat trips because a supporting paper is missing or a name spelling differs across documents. Operators need a calm pre-check tool before citizens reach the official portal."*
- **Transition:** *"Let me show how Sohoj Seva solves this step by step."*

### 0:40–1:20 — Proposed Solution
- **Speaker Notes:** *"Sohoj Seva is not a generic AI chatbot and not an official government portal. It is an operator-assisted readiness tool that combines transparent scheme rules, local document OCR, name-variation reminders, and printable Bengali checklists."*
- **Action:** Show Dashboard (`/`), switch `English` → `বাংলা`, and point out the non-government disclaimer and connection status.
- **Transition:** *"Let's walk through a synthetic citizen session."*

### 1:20–3:40 — Live Product Demonstration (Synthetic `SS-DEMO-*` Data)
1. **Eligibility (1:20–1:55):** Click **Start New Session** → **Continue**. Complete Annapurna Yojana (`v1.0.0`) questions, showing how selecting **Unsure** routes honestly to **Manual Review** instead of a fake pass.
2. **Document Intelligence (1:55–2:35):** Click **Continue to Document Review**. Upload a synthetic printed document, run local **Tesseract.js (`eng+ben`) OCR**, edit the extracted text/name, and click **Save Reviewed Result**. Point out **Name Comparison** flagging a spelling variation without auto-rejecting.
3. **Bengali Checklist & Draft PDF (2:35–3:05):** Click **Continue to Checklist & Draft**. Edit Block/GP, check the operator review box, and download/preview the A4 Bengali PDF.
4. **Offline Recovery & Insights (3:05–3:40):** Open **Sessions**, click **Load Synthetic Demo (5)**, toggle Offline mode / reload, reopen `SS-DEMO-001` from IndexedDB, and open **Insights** to show cohort-protected (`>= 5`) aggregate counts and CSV/PDF export.
- **Transition:** *"Now let's look at how this is built under the hood."*

### 3:40–4:30 — Technology & Differentiation
- **Speaker Notes:** *"The frontend is a React + Vite PWA that precaches the app shell, bundled Noto Sans Bengali fonts, and local Tesseract.js worker/WASM/language files. Session state persists locally in Dexie IndexedDB, and PDFs are generated client-side with jsPDF. Optional Bengali voice assistance runs through a separate Express proxy so BHASHINI API keys never reach the browser."*

### 4:30–5:00 — Limitations & Conclusion
- **Speaker Notes:** *"We are transparent about current boundaries: this MVP covers Annapurna Yojana as our first demonstration scheme, OCR targets printed text, browser IndexedDB is unencrypted, and live BHASHINI voice requires server credentials. Even so, Sohoj Seva demonstrates a practical, privacy-first way to reduce citizen repeat trips. Thank you."*

---

## 2. Demo Failure Contingency Plan

| Failure Scenario | Immediate Fallback Action | Honest Disclosure to Jury |
| :--- | :--- | :--- |
| **Internet unavailable** | Continue using local `npm run preview`, precached OCR, IndexedDB, and PDF export; skip BHASHINI voice demo. | *"Core workflow is offline-first; only external BHASHINI voice requires internet."* |
| **OCR fails or misreads** | Edit the text/name directly in the editable OCR review box and save. | *"Printed-text OCR is an assistant; operator review and manual correction are built in."* |
| **PDF download blocked** | Click **Print (A4)** (`@media print` layout) or show pre-verified PDF structure in `docs/PDF_TEST_RESULTS.md`. | *"A4 print CSS provides an immediate browser fallback alongside jsPDF."* |
| **External deployment unavailable** | Run locally via `cd client && npm run preview` (`http://localhost:4173/`). | *"Running from the verified local production build."* |
| **Slow initial load** | Use an already-loaded browser tab with `sw.js` cached. | *"First load caches ~8 MB of local OCR/font assets; subsequent loads are instant."* |
| **Accidental refresh / session loss** | Reopen the session from **Sessions** (`/sessions`) or click **Load Synthetic Demo (5)**. | *"Sessions are persisted in local IndexedDB (`sohoj_seva_db`)."* |

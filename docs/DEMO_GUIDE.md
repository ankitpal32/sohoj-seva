# Demonstration & Hackathon Presentation Pack — SFIC 2026

> **Context:** Seva First Innovation Challenge (SFIC) 2026 — Eastern Region, Track A: Product or Technology (Village & Panchayat Innovation).  
> **Note:** All demonstration records use **synthetic data only** (`SS-DEMO-*`). No real citizen records or field pilot metrics are claimed.

## 1. Five-Minute Demonstration Script
- **0:00–0:45 — Problem & Identity:** Open Dashboard (`/`). Explain the Panchayat/JSK help-desk problem: citizens lose days due to missing papers or spelling mismatches before reaching `socialregistry.wb.gov.in`. Show `English | বাংলা` toggle and non-government disclaimer.
- **0:45–1:45 — Preliminary Eligibility:** Click **Start New Session** -> **Continue**. Walk through Annapurna Yojana (`v1.0.0`) questions in Bengali, demonstrating an `Unsure` answer routing honestly to **Manual Review** (never a false pass).
- **1:45–2:45 — Document Intelligence:** Continue to **Document Review**. Upload a synthetic printed document image, run local **Tesseract.js (`eng+ben`) OCR**, edit extracted text/name, save as **Reviewed**, and show **Cross-Document Name Comparison** flagging a synthetic spelling variation (`Reema Mandal` vs `Rima Mondal`) without auto-rejecting.
- **2:45–3:30 — Bengali Checklist & Draft PDF:** Continue to **Checklist & Draft**. Toggle Bengali/English, edit Block/GP, confirm operator review, and export A4 Bengali PDFs (`Noto Sans Bengali` bundled offline).
- **3:30–4:30 — Offline Recovery & Insights:** Go to **Sessions**, click **Load Synthetic Demo (5)**, toggle Offline mode / reload, reopen `SS-DEMO-001` from IndexedDB, and open **Insights** to show privacy-preserving aggregate counts (`minCohortThreshold = 5`) and CSV/PDF export.
- **4:30–5:00 — Optional Voice & Closing:** Show optional Bengali voice input/playback controls (with manual fallback) and summarize cost-effective static PWA + local-first architecture.

## 2. Demo Recording Checklist (Synthetic Data Only)
- [ ] Dashboard (`/`), language toggle (`English` / `বাংলা`), and online/offline indicator
- [ ] New Session (`/new-session`) and 6-question Eligibility Assessment
- [ ] Document upload, local OCR, editable review, and Name Comparison
- [ ] Bengali Checklist & Preparation Draft with A4 PDF download
- [ ] Sessions list (`/sessions`) with `Load Synthetic Demo (5)` and `Reset Demo Data`
- [ ] Offline reload & session recovery from IndexedDB
- [ ] Panchayat Insights (`/insights`) with filters and CSV/PDF export
- [ ] Optional Voice Input & Playback controls (if server configured)

## 3. Suggested Slide-by-Slide Presentation Outline (10 Slides)
1. **Title & Identity:** Sohoj Seva (সহজ সেবা) — Making government services easier to access (SFIC 2026, Eastern Region, Track A).
2. **The Problem:** Rural citizens & Panchayat/JSK operators face pre-submission rejections from missing documents, unclear rules, and name mismatches.
3. **Target Users & Workflow:** Operator-assisted help-desk tool (not a citizen self-service chatbot or official portal).
4. **Sohoj Seva Solution:** 5-step guided flow from preliminary rule check to printable Bengali checklist & draft.
5. **Key Differentiators:** Bengali-first, offline-first PWA, zero-PII-storage design, explainable rules, and non-punitive name checks.
6. **Technical Architecture:** React + Vite + Tailwind PWA, Dexie IndexedDB, local Tesseract.js OCR, `jsPDF` + `Noto Sans Bengali`, optional Express BHASHINI proxy.
7. **Document Intelligence & Bengali PDF:** Local printed-text OCR, operator review gate, Unicode name comparison, and A4 Bengali PDFs.
8. **Offline-First & Privacy Safeguards:** 37 precached assets in `sw.js`, no raw ID photos in IndexedDB, small-cohort suppression (`< 5`) in Insights.
9. **Cost & Scalability:** Static PWA hosting (`$0`–low-cost), optional lightweight Node proxy only for online voice, JSON-driven scheme extensibility.
10. **Pilot Readiness & Roadmap:** Proposed 2-week supervised Panchayat/JSK pilot plan with explicit consent and synthetic training.

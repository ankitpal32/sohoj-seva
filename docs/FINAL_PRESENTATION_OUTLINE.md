# Final Presentation Outline (8 Slides) — Sohoj Seva (সহজ সেবা)

1. **Title & Introduction:** Sohoj Seva (সহজ সেবা) — Offline-first, Bengali-first Panchayat help-desk assistant (SFIC 2026, Eastern Region, Track A). Independent prototype disclaimer.
2. **Problem Statement:** Why rural citizens and JSK operators face repeated visits—unclear eligibility, missing documents, and spelling discrepancies across papers.
3. **Proposed Solution:** An operator-assisted pre-submission readiness tool (not a generic chatbot, not an official portal).
4. **Main Workflow (5 Steps):** Intake & Privacy Notice → Preliminary Eligibility → Document Upload, Local OCR & Name Comparison → Bengali/English Checklist & Editable Draft → A4 PDF & Offline Recovery.
5. **Technical Architecture:** React + Vite PWA (37 precached assets including `Noto Sans Bengali` & local Tesseract.js OCR), Dexie IndexedDB (`v2`), and optional Express BHASHINI proxy (`server/`).
6. **Innovation & Differentiation:** Bengali-first UI & A4 PDFs, deterministic source-backed rules (no AI hallucination), non-punitive name comparison, and small-cohort privacy suppression (`< 5`).
7. **Live Demonstration & Test Results:** Synthetic `SS-DEMO-001`..`005` walkthrough + 68 passing automated tests (`6` server + `62` client), ESLint, and production build.
8. **Limitations & Future Scope:** Single scheme, printed-text OCR scope, unencrypted IndexedDB, pending live Chrome/BHASHINI verification, and proposed 2-week supervised pilot plan.

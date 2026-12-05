# Hackathon Submission — Sohoj Seva (সহজ সেবা)

- **Project Name:** Sohoj Seva (সহজ সেবা)
- **Tagline:** Making government services easier to access.
- **Event & Track:** Seva First Innovation Challenge (SFIC) 2026 — Eastern Region, Track A: Product or Technology (Village & Panchayat Innovation).
- **Status:** Independent civic-tech prototype (two-week solo-developer MVP). **Not an official government portal, approval system, or government-endorsed service.**
- **Repository / Deployment URL:** Local workspace build verified; external Git remote and cloud deployment URL not yet published.

## 1. Problem Statement
Citizens in rural and semi-urban West Bengal frequently experience repeated trips to Gram Panchayat offices and Jana Seva Kendras (JSKs) due to unclear scheme rules, missing supporting documents, or name-spelling mismatches across documents—while operators lack an offline-capable, Bengali-first pre-submission tool.

## 2. Target Users
- **Primary Users:** Gram Panchayat and Jana Seva Kendra (JSK) help-desk operators assisting citizens in person.
- **Beneficiaries:** Citizens preparing to apply on official West Bengal portals (`socialregistry.wb.gov.in`).

## 3. Proposed Solution & Core Features
Sohoj Seva provides a calm, operator-assisted 5-step preparation workflow:
1. **Preliminary Eligibility Check:** Versioned, source-backed JSON rules for Annapurna Yojana (`v1.0.0`, Notification No. `2411-WCD/O/AB-4/2026`), routing uncertain answers honestly to **Manual Review**.
2. **Document Intelligence:** Local worker-based `tesseract.js` (`eng+ben`) OCR for printed text, mandatory operator review/editing, scheme-driven document completeness checks, and Bengali/English Unicode name comparison.
3. **Bengali Checklist & Editable Draft PDF:** Printable Bengali/English checklists and clearly labelled preparation drafts (`PREPARATION DRAFT — NOT AN OFFICIAL GOVERNMENT APPLICATION`) using bundled `Noto Sans Bengali` and `jsPDF`.
4. **Offline-First PWA & Local Storage:** Pre-cached app shell, fonts, and OCR assets (`dist/sw.js`), plus Dexie IndexedDB (`sohoj_seva_db` v2) for session recovery and cascading deletion.
5. **Privacy-Preserving Panchayat Insights:** Local aggregate metrics, filters, small-cohort suppression (`< 5` records), and PII-free CSV/PDF exports.
6. **Optional Voice Assistance:** Server-side Express proxy for BHASHINI ASR/TTS (`server/`) with operator confirmation gates and zero impact on offline operation.

## 4. Technology Stack & Architecture
- **Frontend:** React 19, Vite 6, Tailwind CSS v4, React Router v7, Lucide React, Dexie v4, Tesseract.js v6, jsPDF v3, `@fontsource/noto-sans-bengali`.
- **Optional Voice Backend:** Node.js, Express v5, CORS, dotenv, per-IP rate limiting.
- **Testing:** Vitest, Supertest, `fake-indexeddb`.

## 5. Privacy, Safety & Limitations
- Never requests Aadhaar numbers, never stores raw ID photographs in IndexedDB, never auto-rejects on name similarity, and never submits to official government portals.
- **Current Limitations:** Single demonstration scheme (`annapurna-yojana`), printed-text OCR scope, unencrypted browser IndexedDB, live BHASHINI calls unverified without credentials, and live Chrome/Android interactive QA pending host browser availability.

## 6. Future Scope
- Supervised 2-week Panchayat/JSK pilot with explicit citizen consent and synthetic training (`docs/PILOT_READINESS_PLAN.md`).
- Additional West Bengal scheme JSON configurations and optional opt-in aggregate sync.

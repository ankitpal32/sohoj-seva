# Copy-Ready Hackathon Submission Content — Sohoj Seva (সহজ সেবা)

## Project Title
Sohoj Seva (সহজ সেবা)

## Short Tagline
Making government services easier to access.

## One-Line Description
An offline-first, Bengali-first Panchayat help-desk assistant prototype that helps operators check preliminary scheme eligibility, review documents, and generate printable Bengali checklists.

## Problem Statement
Citizens in rural and semi-urban West Bengal often face repeated trips to Gram Panchayat offices and Jana Seva Kendras (JSKs) due to unclear scheme requirements, missing supporting documents, and name-spelling mismatches across papers. Help-desk operators lack a calm, offline-capable, Bengali-first pre-submission tool to prepare citizens before formal portal entry.

## Proposed Solution
Sohoj Seva is an operator-assisted preparation prototype for Gram Panchayat and JSK help desks. Using versioned, source-backed rules (starting with West Bengal's Annapurna Yojana), local printed-text OCR, cross-document name comparison, and local IndexedDB storage, it helps operators identify readiness gaps early and generate a printable Bengali/English checklist and editable preparation draft.

## Target Users
- **Primary:** Gram Panchayat and Jana Seva Kendra (JSK) help-desk operators.
- **Secondary Beneficiaries:** Citizens seeking preliminary guidance before applying on official portals (`socialregistry.wb.gov.in`).

## Core MVP Features
- Bilingual (`English` / `বাংলা`) operator interface and A4 PDF checklists.
- Transparent, versioned preliminary eligibility engine (`annapurnaYojana.v1.json`) with honest manual-review routing.
- Local worker-based `tesseract.js` (`eng+ben`) OCR for printed documents with mandatory operator review/editing.
- Bengali/English Unicode name comparison that flags possible spelling variations without auto-rejecting.
- Offline-first PWA shell (`dist/sw.js`) and local Dexie IndexedDB persistence (`sohoj_seva_db` v2).
- Privacy-preserving Panchayat Insights dashboard (`minCohortThreshold = 5` cohort suppression, CSV/PDF export).
- Optional Bengali/English voice assistance via a server-side Express BHASHINI proxy (`server/`).

## Technology Stack
React 19, Vite 6, Tailwind CSS v4, React Router v7, Lucide React, Dexie v4 (IndexedDB), Tesseract.js v6, jsPDF v3, `@fontsource/noto-sans-bengali`, Node.js + Express v5 (optional BHASHINI proxy), Vitest + Supertest.

## Innovation and Differentiation
Unlike generic AI chatbots that can hallucinate scheme rules, Sohoj Seva uses deterministic, source-backed JSON rules, works offline after initial load, prioritizes readable Bengali output, and treats OCR and name matching strictly as operator-reviewed aids rather than automated rejections.

## Privacy and Accessibility Approach
- Never requests Aadhaar numbers, never stores raw ID photographs in IndexedDB, and never claims official government approval.
- Strips PII at the analytics boundary and suppresses granular breakdowns below 5 sessions.
- Mobile-first (`360px+`) and desktop-ready with bundled `Noto Sans Bengali` fonts.

## Current Limitations
- Single demonstration scheme (`annapurna-yojana@1.0.0`).
- OCR is scoped to printed text; browser IndexedDB is unencrypted.
- Live BHASHINI voice requires server-side API credentials; live Chrome/Android interactive QA is pending host browser availability.

## Future Scope
- Supervised 2-week Panchayat/JSK pilot (`docs/PILOT_READINESS_PLAN.md`).
- Additional West Bengal scheme JSON configurations and optional opt-in aggregate sync after independent security review.

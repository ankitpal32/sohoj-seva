# Implementation Roadmap

Designed for a solo developer on a progressive timeline.

## Stage 1: Professional Project Foundation (Completed)
- Responsive application shell, light civic-tech design system, centralized `en`/`bn` localization, 5 core pages, and PWA manifest.

## Stage 2: Annapurna Yojana Eligibility Engine (Completed)
- Versioned scheme JSON config (`annapurnaYojana.v1.json`), schema validation, pure deterministic evaluator, bilingual explanations, and Vitest suite.

## Stage 3: Document Intelligence (Completed)
- Worker-based `tesseract.js` OCR (`eng+ben`, `ben`, `eng`), editable OCR review, scheme-driven document completeness validation, and Bengali/English name comparison engine.

## Stage 4: Bengali Checklist & Application Draft Generator (Completed)
- Scheme-driven Bengali/English checklist generator, editable application preparation draft with provenance tracking, bundled `Noto Sans Bengali` font, A4 `@media print`, and `jsPDF` export.

## Stage 5: Offline-First PWA, Data Persistence & Audit Repairs (Completed)
- Project audit & repairs across Stages 1–4 (`docs/PROJECT_AUDIT_AND_REPAIRS.md`).
- Local bundling of Tesseract.js worker, WASM cores, and `eng`/`ben` `traineddata.gz` + full `dist/sw.js` precaching.
- Dexie IndexedDB persistence (`sessions`, `documents`, `preferences`) with versioned v1→v2 migration, quota/error handling, session recovery, and cascading deletion.

## Stage 6: Panchayat Insights & Operational Analytics (Completed)
- Privacy-preserving local-first analytics engine (`insightsAggregator.js`, `insightsExporter.js`) with `minCohortThreshold = 5` small-cohort suppression.
- Storage-boundary PII stripping (`listAnalyticsRecords`), filters (date, scheme, assessment, document readiness), operational trends, and privacy-safe CSV & A4 PDF exports.

## Stage 7: Bengali Voice Assistance & BHASHINI Integration (Completed)
- Optional Express BHASHINI proxy (`server/`) with server-side credentials, dynamic `getModelsPipeline` discovery, rate limiting, and timeouts.
- Optional frontend `VoiceInputPanel` (operator-confirmed transcription) and `VoicePlaybackControl` (BHASHINI TTS + capability-checked browser fallback) preserving 100% offline workflow.

## Planned Future Work
- Optional Node.js + Express + MongoDB aggregate sync (explicitly opt-in, non-PII).

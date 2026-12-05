# Architecture — Sohoj Seva (সহজ সেবা)

## Overview
Sohoj Seva follows a feature-oriented, offline-first React + Vite frontend architecture designed for a solo developer to iterate cleanly across stages.

## Directory Structure

```text
client/
  public/
    icons/              # Original non-government SVG & PNG app icons
    ocr/                # Local Tesseract.js worker, WASM cores & eng/ben traineddata
    manifest.webmanifest
    sw.js               # Precache template populated at build time
  src/
    app/                # App root, router, LanguageContext
    components/
      common/           # BrandMark, StatusBadge, EmptyState, DisclaimerBanner
      layout/           # AppLayout (responsive sidebar + header + bottom nav + SW update banner)
      navigation/       # Sidebar, BottomNav, navItems config
    config/schemes/     # Versioned scheme JSON configs (annapurnaYojana.v1.json)
    features/
      assessment/       # Eligibility intake, evaluation, and workflow orchestration
      dashboard/        # Operator dashboard backed by local session repository
      documents/        # Document upload, local OCR review, completeness & name comparison
      insights/         # Insights foundation (empty state until analytics stage)
      intake/           # New session entry screen
      preparation/      # Bengali/English checklist & editable draft preview + PDF/Print
      schemes/          # Scheme directory
      sessions/         # Local session history (search, filter, reopen, delete)
    hooks/              # useLanguage, useOnlineStatus
    lib/
      analytics/        # insightsAggregator, insightsExporter
      documents/        # completeness, nameComparator, checklistGenerator, draftGenerator, pdfGenerator
      eligibility/      # schemaValidator, schemeLoader, eligibilityEvaluator, resultExplainer
      ocr/              # imagePreprocessor, ocrService
      storage/          # Dexie IndexedDB schema/migrations (db.js) & sessionRepository.js
      voice/            # voiceCapabilities, audioRecorder, voiceClient
      registerSW.js     # Service worker registration & update handler
    localization/       # Centralized en.js & bn.js dictionaries
    styles/             # index.css (Noto Sans Bengali + Tailwind v4 + @media print A4)
server/                 # Optional Express BHASHINI proxy (server-side env keys, rate limit, timeout)
docs/                   # Product, architecture, audit, offline, privacy, voice & test docs
```

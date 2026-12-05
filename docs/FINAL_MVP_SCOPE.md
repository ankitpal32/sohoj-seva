# Final MVP Scope — Sohoj Seva (সহজ সেবা)

**Context:** SFIC 2026 Eastern Region Track A — Two-week, solo-developer civic-tech MVP.

## Locked Scope Covered
1. **Public Landing Page (`/`):** Sohoj Seva branding, problem/solution framing, 3 audience cards (`/citizen`, `/operator`, `/supervisor`), 4-step workflow, Annapurna Yojana overview, implemented features, privacy/transparency section, FAQ accordion, Bengali/English toggle, scrollable mobile drawer, and non-government disclaimer.
2. **Citizen Experience (`/citizen`):** Annapurna Yojana overview, preliminary eligibility reference, interactive printable document checklist, preparation steps, FAQs, official portal link, and direct CTA to start preliminary eligibility check (`/operator/new-session`)—with zero access to operator IndexedDB sessions.
3. **Operator Workspace (`/operator/*`):** Dashboard, new session intake, 6-question preliminary assessment, document upload/preview, local `tesseract.js` (`eng+ben`, `ben`, `eng`) OCR, editable OCR text, missing-document detection, name variation review, Bengali/English checklist & editable draft PDF with error banner fallback, session save/reopen, and manual application-status tracking (`in_progress`, `assessment_complete`, `documents_pending`, `checklist_ready`, `submitted_externally`, `follow_up_needed`, `closed`).
4. **Supervisor Overview (`/supervisor`):** Aggregated session/assessment/review/readiness metrics, missing-document categories, and trends (`>= 5` cohort threshold, zero PII, clearly labelled as a demonstration overview).
5. **Offline & Persistence:** Build-time `dist/sw.js` precaching, Dexie IndexedDB (`sohoj_seva_db` v2), graceful storage errors, dev-mode SW cleanup, and honest offline indicators.
6. **UI/UX, Accessibility & Privacy:** Unified `#FFFFFF` / `#D95A00` / `#F5A000` / `#702900` / `#F7E5D2` palette, responsive `320px–1440px+` & `200%` zoom layouts, skip-to-content links & `focus-visible` outlines, zero Aadhaar storage, zero raw ID photos in IndexedDB, and clear non-government disclaimers.

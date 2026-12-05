# AGENTS.md — Sohoj Seva (সহজ সেবা)

Persistent engineering and product-safety instructions for all contributors and AI coding agents working on this repository.

## 1. Development Discipline
- **Build progressively, one stage at a time.** Do not implement future-stage features (eligibility engine, OCR, AI/LLM, BHASHINI, MongoDB, SMS/WhatsApp) prematurely.
- **Preserve existing working functionality.** Inspect the workspace before making changes and do not overwrite or delete files without a clear reason.
- **Use JavaScript (ES modules) and the agreed stack:** React, Vite, Tailwind CSS, React Router, Lucide React.
- **Do not introduce unnecessary dependencies**, complex state-management libraries, or backend infrastructure before the stage that requires them.
- **Keep it maintainable for a solo developer** on a 14-day timeline.

## 2. Architecture & Code Quality
- **Prefer reusable components** (`client/src/components/common/`, `layout/`, `navigation/`).
- **Keep business logic separate from UI** (place hooks in `client/src/hooks/`, utilities in `client/src/lib/`, translations in `client/src/localization/`).
- **Centralize localization:** Never scatter hardcoded language conditionals (`lang === 'bn' ? ... : ...`) inside UI components. Add keys to `en.js` and `bn.js`.
- **Maintain Bengali readability:** Ensure system Bengali-friendly font fallbacks and comfortable line-heights; avoid external CDN font dependencies that break offline usage.

## 3. Civic-Tech Integrity, Privacy & Safety
- **Never fabricate official information or statistics.** If there is no data, render an honest, calm empty state or zero state.
- **Clearly label sample or preview data** if introduced in later stages.
- **Protect personal information (PII):**
  - Never collect or store real Aadhaar numbers or citizen personal records in this prototype.
  - Never store identity-document photographs.
  - Never expose personal information in analytics or insights.
- **No false government claims:**
  - Never use government emblems, Ashoka symbols, or official department logos.
  - Never claim the prototype is an official government portal or that it has officially verified eligibility or submitted an application.
  - Keep the subtle disclaimer visible: *"Independent prototype. Not an official government portal."*

## 4. Verification Before Reporting Completion
- Run `npm run lint` and `npm run build` in `client/` and resolve all errors.
- Verify routes, language toggle (`English` / `বাংলা`), responsive layouts (mobile `360px+`, tablet `768px`, desktop `1280px+`), service worker registration, online/offline indicator, and zero console errors in the browser.

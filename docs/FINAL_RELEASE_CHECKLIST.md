# Final Release Checklist — Sohoj Seva (সহজ সেবা)

## 1. Functional Testing
- [x] Eligibility engine, missing/invalid/manual-review rules tested (`12/12` passed)
- [x] OCR validation, completeness, and Bengali/English name comparison tested (`19/19` passed)
- [x] Checklist, editable draft, and A4 PDF generation tested (`8/8` passed)
- [x] End-to-end synthetic workflow & landing navigation tested (`4/4` passed)

## 2. Security & Privacy
- [x] Server-side-only `BHASHINI_*` credentials (`0` secrets in `client/dist/`)
- [x] Backend rate limiting, timeout, and input validation tested (`6/6` passed)
- [x] PII stripped at analytics boundary (`listAnalyticsRecords`) + `< 5` cohort suppression
- [x] Citizen Guide isolated from IndexedDB (`multiExperiencePrivacy.test.js`: `3/3` passed)
- [x] No raw ID photographs stored in IndexedDB

## 3. Deployment
- [x] `npm run lint` (`0` errors) and `npm run build` passed
- [x] SPA fallback configs (`_redirects`) and `VITE_API_BASE_URL` ready
- [ ] External cloud deployment URL (not deployed externally yet)

## 4. Mobile Responsiveness & Accessibility
- [x] Responsive `320px–1440px+` grids, `44px` touch targets, `overflow-x: clip`, skip-to-content links, and `focus-visible` outlines implemented
- [ ] Live Chrome/Android DevTools viewport & `200%` zoom inspection (unavailable in host environment)

## 5. Offline Verification
- [x] `dist/sw.js` precaches built assets (app shell, fonts, icons, local OCR files)
- [x] Dexie IndexedDB persistence, v1→v2 migration, and cascading delete tested (`8/8` passed)
- [ ] Live browser offline-toggle reload test (unavailable in host environment)

## 6. Documentation & Demo Readiness
- [x] `FINAL_MVP_SCOPE.md`, `FINAL_MVP_GAP_AUDIT.md`, `FINAL_MVP_TEST_RESULTS.md`, `FINAL_MVP_KNOWN_LIMITATIONS.md`, `FINAL_DEMO_GUIDE.md`, and `FINAL_RELEASE_CHECKLIST.md` updated
- [x] Synthetic demo seeder & reset (`SS-DEMO-001`..`005`) tested (`2/2` passed)

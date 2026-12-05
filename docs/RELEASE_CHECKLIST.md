# Release Checklist — Sohoj Seva (সহজ সেবা)

- [x] `server/` unit & security tests pass (`npm test`: 6/6)
- [x] `client/` unit & integration tests pass (`npm test`: 61/61 across 11 files)
- [x] `client/` ESLint check passes (`npm run lint`: 0 errors, 0 warnings)
- [x] `client/` production build passes (`npm run build`)
- [x] `dist/sw.js` precache manifest includes app shell, fonts, PNG icons, and local OCR assets
- [x] SPA routing fallbacks (`_redirects`, `vercel.json`) present
- [x] Zero `BHASHINI_*` secrets in `client/dist/`
- [x] Synthetic demo seeder & reset verified (`demoSeeder.test.js`: 2/2)
- [ ] Live browser/Android interactive & offline DevTools pass (pending host Chrome remote debugging or manual run)
- [ ] Live BHASHINI API verification (pending real BHASHINI credentials)

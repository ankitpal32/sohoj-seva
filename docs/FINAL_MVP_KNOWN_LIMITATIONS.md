# Final MVP Known Limitations — Sohoj Seva (সহজ সেবা)

1. **Single Scheme:** Only Annapurna Yojana (`annapurna-yojana@1.0.0`) is configured; rules are preliminary and informational only.
2. **Printed-Text OCR Scope:** `tesseract.js` (`eng+ben`) targets printed text; handwritten text and poor-quality photos require manual operator correction.
3. **Unencrypted Local Storage:** Browser IndexedDB (`sohoj_seva_db`) is unencrypted; clearing browser data removes saved sessions.
4. **Single-Operator Architecture:** `/supervisor` is a demonstration overview interface, not multi-user authentication or RBAC.
5. **Optional Voice Proxy:** BHASHINI ASR/TTS requires server-side credentials in `server/.env` and internet connectivity.
6. **Live Browser / Device QA Pending:** Automated tests (`75/75` total: `69` client + `6` server), ESLint, Vite production build, and HTTP `200` route checks all passed, while live Chrome DevTools runs (`320px–1440px`, `200%` zoom, live OCR WASM, live offline reload) were not executed in this environment because Chrome remote debugging was disabled.
7. **No Official Portal Integration:** Sohoj Seva does not submit applications to `socialregistry.wb.gov.in` or verify official eligibility.

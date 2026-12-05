# Known Limitations — Sohoj Seva MVP

1. **Single Demonstration Scheme:** Only Annapurna Yojana (`annapurna-yojana@1.0.0`) is configured; rules are preliminary and informational only.
2. **OCR Printed-Text Scope:** Tesseract.js (`eng+ben`) targets printed text; handwritten text and poor-quality photos require manual operator entry/correction.
3. **Unencrypted Local Storage:** IndexedDB (`sohoj_seva_db`) is unencrypted browser storage; clearing browser data deletes local sessions.
4. **Optional BHASHINI Voice:** Requires server-side BHASHINI credentials in `server/.env`; unavailable offline or without credentials (manual typing remains primary).
5. **Live Browser & Device QA Pending:** All 68 automated Vitest tests, ESLint, and Vite production builds passed, while live Chrome/Android interactive runs and screenshots were not executed in this environment due to unavailable Chrome remote debugging.
6. **No Official Portal Integration:** Sohoj Seva does not submit applications to `socialregistry.wb.gov.in` or verify official eligibility.

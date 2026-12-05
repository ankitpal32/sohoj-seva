# Security & Privacy Review — Stage 9

## 1. API Key & Environment Security
- `BHASHINI_USER_ID`, `BHASHINI_ULCA_API_KEY`, and `BHASHINI_INFERENCE_API_KEY` are read strictly in `server/src/config/bhashiniConfig.js` via `process.env`.
- Verified `0` occurrences of `BHASHINI_INFERENCE_API_KEY` or `BHASHINI_ULCA_API_KEY` in `client/dist/assets/*.js`.
- `.gitignore` excludes `.env` and `.env.local`; `.env.example` files contain placeholders only.

## 2. Backend Request Validation & Protections
- `server/src/app.js`: Configurable multi-origin CORS (`CORS_ORIGIN`) and `7mb` JSON body limit.
- `server/src/services/bhashiniService.js`: Validates audio format (`wav`, `webm`, `ogg`, `mp3`), max base64 size (`5 MB`), max TTS text (`1000` chars), supported languages (`bn`, `en`), and `15s` `AbortController` timeouts.
- `server/src/routes/voiceRoutes.js`: Per-IP rate limiter (`30 req/min` default) and sanitized error codes; zero logging of audio or transcripts.

## 3. Client Storage, Uploads & Analytics Privacy
- Uploaded document images stay in temporary `ObjectURL` memory (`URL.revokeObjectURL` on replace/remove/unmount) and are **never** stored in IndexedDB.
- Voice recordings are held in memory only and discarded immediately after transcription.
- Analytics (`listAnalyticsRecords`) strips `extractedText`, `extractedName`, `fileName`, and `operatorEdits` at the IndexedDB boundary, and suppresses breakdowns below `5` records.
- Cascading deletion (`deleteSession`) removes both session and associated document rows.

## 4. Remaining Security Limitations
- **Unencrypted IndexedDB:** Browser IndexedDB is not encrypted at rest. Anyone with unlocked access to the browser profile can inspect local session metadata/OCR text.
- **Prototype Boundary:** Not independently penetration-tested or hardened for unrestricted production storage of sensitive citizen identity documents.

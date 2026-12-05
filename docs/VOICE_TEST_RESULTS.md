# Voice & Stage 7 Regression Test Results

**Test Date:** `2026-12-05`

## Server Tests (`npm test` in `server/`)
- `src/__tests__/voiceRoutes.test.js`: **6/6 passed**
  - Health endpoint without credential leakage
  - `503 service_not_configured` when BHASHINI keys are absent
  - Validation of empty audio, unsupported format (`flac`), unsupported language (`fr`), and oversized audio (`> 5 MB`)
  - Bengali ASR & TTS proxy success with zero `console.log` calls
  - Provider `401` (`provider_unauthorized`), `429` (`provider_rate_limited`), and `AbortError` (`provider_timeout`)
  - Per-IP rate limiting (`429 rate_limit_exceeded`)

## Client Tests (`npm test` in `client/`)
All **10 test files (59 tests)** passed, including:
- `src/lib/voice/__tests__/voiceWorkflow.test.js`: **6/6 passed** (browser capability & missing Bengali voice detection, mic permission granted/denied, audio blob validation, Bengali/English proxy transcription + offline/network errors, TTS playback/cancellation + missing Bengali voice fallback, backend health check).
- Full Stages 2–6 regression suites: **53/53 passed**.

## Security, Lint & Build
- `Select-String` on `client/dist/assets/*.js`: **0 matches** for `BHASHINI_INFERENCE_API_KEY` or `BHASHINI_ULCA_API_KEY`.
- `npm run lint` (in `client/`): **Passed** (`0` errors, `0` warnings).
- `npm run build` (in `client/`): **Passed** (`6.08s`).

## Honest Scope Limitations
- **Live BHASHINI API & Bengali Speech Dataset:** Live BHASHINI calls and real-world Bengali accent/noise accuracy were not tested because no live BHASHINI credentials were supplied in this environment.
- **Live Browser Mic/Audio & Screenshots:** Interactive Chrome DevTools checks and screenshots were not captured because Chrome remote debugging (`DevToolsActivePort`) was unavailable.

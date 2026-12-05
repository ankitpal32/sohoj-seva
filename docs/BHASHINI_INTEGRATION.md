# BHASHINI Integration — Stage 7

## Official Endpoints Used
- **Pipeline Configuration / Model Discovery:**  
  `POST https://meity-auth.ulcacontrib.org/ulca/apis/v0/model/getModelsPipeline`
- **Pipeline Inference (ASR & TTS):**  
  `POST https://dhruva-api.bhashini.gov.in/services/inference/pipeline`

## Server-Side Configuration (`server/.env.example`)
All credentials are stored strictly in `server/.env` (never in `client/`):
- `BHASHINI_USER_ID`
- `BHASHINI_ULCA_API_KEY`
- `BHASHINI_INFERENCE_API_KEY`
- `BHASHINI_PIPELINE_ID`
- Optional configurable service ID overrides: `BHASHINI_ASR_SERVICE_ID_BN`, `BHASHINI_ASR_SERVICE_ID_EN`, `BHASHINI_TTS_SERVICE_ID_BN`, `BHASHINI_TTS_SERVICE_ID_EN`
- `BHASHINI_REQUEST_TIMEOUT_MS` (default `15000`), `VOICE_RATE_LIMIT_MAX` (default `30` per minute)

## Current Credential & Verification Status
- **Live BHASHINI Credentials:** Not present in this environment (`service_not_configured` returned cleanly when unconfigured).
- **Model IDs:** Kept configurable via environment variables or dynamic `getModelsPipeline` discovery—no unverified model IDs are hardcoded.
- **Offline Behavior:** When offline, external BHASHINI voice calls are disabled with an understandable notice, while manual typing and all offline features continue normally.

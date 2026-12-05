# Voice Privacy and Consent — Stage 7

## Consent & Transparency
- **Operator-Initiated Only:** No background listening, no wake-word detection, and no recording unless the operator clicks **Start Voice Input**.
- **External Processing Disclosure:** `VoiceInputPanel` clearly informs the operator when audio is sent to the server proxy (BHASHINI) for online transcription.
- **Permission Denial Handling:** `NotAllowedError` / `PermissionDeniedError` surfaces a calm Bengali/English message directing the operator to manual typing.

## Data Minimization & Retention
- Temporary audio is held only in memory during recording/upload and discarded immediately.
- MediaStream tracks are stopped immediately upon `stop()` or `cancel()`.
- Audio recordings are **never** stored in IndexedDB or `localStorage`.
- Neither the Express backend nor the React client logs audio bytes or recognized transcripts to `console`.
- Spoken TTS playback reads only reviewed application explanations and guidance—never Aadhaar numbers or sensitive personal identifiers.

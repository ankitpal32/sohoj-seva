# Voice Assistance Architecture — Stage 7

## Design Principle: Strictly Optional Assistant
Voice assistance in Sohoj Seva (সহজ সেবা) is an **optional convenience layer**. The entire help-desk workflow (intake, eligibility evaluation, document review, OCR, checklist, draft PDF, IndexedDB persistence, and Panchayat Insights) remains 100% functional without a microphone, internet connection, or BHASHINI API credentials.

## Components
- **Backend Proxy (`server/`):** Express API (`/api/voice/health`, `/api/voice/asr`, `/api/voice/tts`) keeping all BHASHINI credentials server-side.
- **Capability Detection (`client/src/lib/voice/voiceCapabilities.js`):** Checks `getUserMedia`, `MediaRecorder`, `SpeechRecognition`, `speechSynthesis`, and actual Bengali (`bn*`) voice availability before offering browser playback.
- **Recorder (`client/src/lib/voice/audioRecorder.js`):** Operator-initiated recording with explicit permission handling, 5 MB cap, format validation (`wav`, `webm`, `ogg`, `mp3`), and immediate track/buffer cleanup.
- **Client UI (`client/src/features/voice/`):**
  - `VoiceInputPanel.jsx`: Start/stop recording, duration timer, editable transcription box, and **Confirm & Apply** / **Reject** controls (never auto-applies or overwrites existing input without confirmation).
  - `VoicePlaybackControl.jsx`: Play/stop button for reading reviewed intake questions, eligibility explanations, missing-document notices, and checklist guidance.

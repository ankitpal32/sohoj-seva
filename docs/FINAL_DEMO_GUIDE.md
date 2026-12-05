# Final Five-Minute Hackathon Demo Guide — Sohoj Seva (সহজ সেবা)

> **Demo Rule:** Use **synthetic data only** (`SS-DEMO-001`..`005`). Prioritize the live working product over slides.

## Startup Commands
```bash
# Terminal 1 (Optional Voice Backend)
cd server && npm start

# Terminal 2 (Frontend Production Preview)
cd client && npm run preview
```
Open `http://localhost:4173/`.

## Five-Minute Pitch & Live Demonstration Sequence
1. **0:00–0:45 — Opening & Public Landing Page (`/`):**  
   *"At Gram Panchayats and JSKs, citizens often lose days to preventable pre-submission issues—missing papers or name mismatches. Sohoj Seva is an offline-first, Bengali-first assistance platform—not an official government portal."* Show the landing page (`/`), `English | বাংলা` toggle, 3 role cards, and non-government disclaimer.
2. **0:45–1:20 — Citizen Experience (`/citizen`):**  
   Click **Citizen Guide** (`/citizen`). Show Annapurna Yojana overview, interactive document checklist, and **Start Preliminary Eligibility Check** CTA.
3. **1:20–2:15 — Preliminary Eligibility (`/operator/new-session` → `/operator/new-session/workflow`):**  
   Complete Annapurna Yojana (`v1.0.0`) intake questions in Bengali. Show an `Unsure` answer routing to **Manual Review** (never a false pass) and condition-by-condition explanations.
4. **2:15–3:10 — Document Intelligence:**  
   Continue to **Document Review**. Upload a synthetic printed document, run local OCR (`eng+ben`), edit extracted text/name, save as **Reviewed**, and show **Name Comparison** flagging a spelling variation without auto-rejecting.
5. **3:10–3:55 — Bengali Checklist & Draft PDF:**  
   Continue to **Checklist & Draft**. Edit Block/GP, confirm operator review, and export A4 Bengali & English PDFs (`Noto Sans Bengali` bundled offline, labelled `"PREPARATION DRAFT - NOT AN OFFICIAL GOVERNMENT APPLICATION"`).
6. **3:55–4:35 — Saved Sessions & Supervisor Overview (`/operator/sessions` & `/supervisor`):**  
   Open **Sessions**, click **Load Synthetic Demo (5)**, update a manual status, reopen `SS-DEMO-001` from IndexedDB, and open **Supervisor Overview** (`/supervisor`) to show aggregate-only metrics (`minCohortThreshold = 5`, zero PII).
7. **4:35–5:00 — Architecture, Limitations & Closing:**  
   Summarize the stack (React + Vite PWA, Dexie, local Tesseract.js, `jsPDF`, optional Express BHASHINI proxy), state honest limitations (single scheme, printed-text OCR, unencrypted local storage), and close with: *"Sohoj Seva helps operators prepare citizens accurately before they reach the official portal."*

## Backup Plan (If OCR or Network Fails Live)
- If live camera/image OCR is slow on a demo laptop, use **Load Synthetic Demo (5)** in `/operator/sessions` and reopen `SS-DEMO-001` (pre-populated synthetic Bengali OCR text, reviewed status, and draft fields).
- If internet is unavailable, omit voice ASR/TTS and demonstrate offline IndexedDB + A4 PDF generation directly.

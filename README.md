# Sohoj Seva (সহজ সেবা)

> **Independent prototype. Not an official government portal.**

**Tagline:** Making government services easier to access.

**Sohoj Seva** is an offline-first, Bengali-first civic-tech assistance platform for Gram Panchayat and Jana Seva Kendra (JSK) operators, built for **SFIC 2026 — Eastern Region, Track A**. It helps citizens prepare welfare scheme applications accurately before visiting an official portal—preventing avoidable rejections from missing documents or name-spelling mismatches.

---

## Core Capabilities

- **Three Role-Based Experiences:**
  - **Citizen (`/citizen`):** Public scheme guide, preliminary eligibility reference, and interactive printable document checklist (isolated from operator records).
  - **Operator (`/operator`):** Complete 5-step workflow—intake, rule-based preliminary assessment, local Bengali/English OCR review, name-variation check, bilingual checklist & editable draft A4 PDF export, IndexedDB persistence, and manual status tracking.
  - **Supervisor (`/supervisor`):** Aggregate-only operational overview with `< 5` cohort privacy suppression and zero PII.
- **Supported West Bengal Schemes (`/schemes/:schemeId`):**
  1. **Annapurna Yojana** — Rule-based preliminary eligibility assessment & document preparation.
  2. **Mukhyamantri Krishak Samman Nidhi (MKSN)** — Two-component farmer assistance reference (information & manual review only).
  3. **Bharosha Scheme (BHARSHA)** — Youth assistance reference scheduled effective `1 January 2027` (information & manual review only).
- **Offline-First & Privacy-Safe:**
  - Local `tesseract.js` (`eng+ben`) OCR, bundled `Noto Sans Bengali` A4 PDF generation, Dexie IndexedDB (`sohoj_seva_db`), and Service Worker app-shell caching.
  - Zero Aadhaar numbers or raw identity-document photographs stored in IndexedDB.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Lucide React
- **Offline & Document Processing:** Dexie (IndexedDB), Service Worker, `tesseract.js`, `jsPDF`
- **Optional Voice Proxy (`server/`):** Node.js, Express (BHASHINI ASR/TTS with server-side credentials)

---

## Quick Start

```bash
# 1. Start Frontend
cd client
npm install
npm run dev
```

Open `http://localhost:5173/`.

```bash
# 2. Optional Voice Backend (only if using BHASHINI voice features)
cd server
npm install
cp .env.example .env
npm start
```

### Tests & Build

```bash
cd client && npm test && npm run lint && npm run build
cd ../server && npm test
```

- **Client Tests:** `16` files, `78/78` passed
- **Server Tests:** `1` file, `6/6` passed

---

## Key Documentation

- [Final 5-Minute Demo Guide](docs/FINAL_DEMO_GUIDE.md)
- [Final MVP Scope](docs/FINAL_MVP_SCOPE.md)
- [Final Test Results](docs/FINAL_MVP_TEST_RESULTS.md)
- [Scheme Sources](docs/SCHEME_SOURCES.md)
- [Privacy and Safety](docs/PRIVACY_AND_SAFETY.md)
- [Known Limitations](docs/FINAL_MVP_KNOWN_LIMITATIONS.md)

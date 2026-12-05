# User Experiences & Route Architecture — Stage 13

Sohoj Seva (সহজ সেবা) provides three distinct, clearly separated user experiences on top of a single-operator local-first MVP:

| Experience | Route(s) | Purpose | Data Access |
| :--- | :--- | :--- | :--- |
| **Public Landing Page** | `/` | Introduces Sohoj Seva, audiences, 6-step workflow, capabilities, and disclaimer. | Static localization only |
| **1. Citizen / Applicant** | `/citizen` | Helps citizens understand Annapurna Yojana, required documents, FAQs, and help-desk process. | Static `annapurnaYojana.v1.json` only (zero IndexedDB) |
| **2. CSC / JSK Operator** *(Primary)* | `/operator`, `/operator/new-session`, `/operator/new-session/workflow`, `/operator/sessions`, `/operator/schemes`, `/operator/insights` | Full intake, eligibility, OCR, name comparison, checklist/PDF, and session management workspace. | Full local IndexedDB (`sohoj_seva_db` v2) |
| **3. Gram Panchayat Supervisor** | `/supervisor` | Aggregated operational activity, pending reviews, document readiness, and trends. | Strictly aggregated `listAnalyticsRecords()` only (zero PII) |

> **Important Architectural Note:** Role separation is a navigation and UX boundary—not multi-user authentication or enterprise RBAC. Supervisor access is clearly labelled as a demonstration overview interface.

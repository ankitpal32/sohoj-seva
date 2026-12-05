# Checklist Generation — Stage 4

## Overview
`client/src/lib/documents/checklistGenerator.js` generates a structured, printable Bengali and English preparation checklist from the active scheme configuration (`annapurnaYojana.v1.json`), preliminary eligibility evaluation (`assessmentResult`), and document completeness state (`completeness`).

## Included Sections
- **Branding & Disclaimer:** Sohoj Seva (সহজ সেবা) identity and explicit non-government prototype disclaimer.
- **Session Metadata:** Non-PII session reference (`SS-YYYYMMDD-XXXX`), scheme name, version, and generation date.
- **Eligibility Summary:** Preliminary outcome title and explanation in the selected language (`bn` or `en`).
- **Required Document Checklist:** Dynamic list read from `schemeConfig.requiredDocuments` with live review statuses.
- **Attention Items:** Missing documents, documents requiring manual review, and unresolved/missing eligibility questions.
- **Next Steps:** Clear, plain-language action items for both the Panchayat/JSK operator and the citizen.

## Safeguards
- No Aadhaar numbers, bank account numbers, or raw OCR dumps are included.
- Scheme rules are read dynamically from JSON config, never hardcoded.

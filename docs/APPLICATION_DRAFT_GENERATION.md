# Application Draft Generation — Stage 4

## Overview
`client/src/lib/documents/draftGenerator.js` generates an editable, non-official application preparation draft from `schemeConfig.draftFields` and current session data.

## Mandatory Labelling
- **English:** `PREPARATION DRAFT — NOT AN OFFICIAL GOVERNMENT APPLICATION`
- **Bengali:** `প্রস্তুতি খসড়া — এটি কোনো সরকারি আবেদনপত্র নয়`

## Data Provenance & Integrity
Every draft field tracks its origin:
- `operator_input`: Prefilled from operator-entered eligibility answers.
- `ocr_extracted`: Prefilled from OCR-extracted document name (marked unconfirmed until operator saves).
- `operator_reviewed_ocr`: Prefilled from an operator-reviewed document.
- `operator_edited`: Edited directly by the operator in the Draft Preview.
- `missing`: Not provided or unconfirmed (never fabricated).

## Operator Review Gate
Draft PDF download is disabled until the operator explicitly checks the review confirmation box acknowledging that the document has been reviewed and is not an official government submission.

# Document Intelligence — Stage 3 Architecture & Safeguards

## Overview
Stage 3 adds an operator-assisted document review workflow integrated into the existing Stage 2 eligibility flow:

`Eligibility assessment → Document upload → OCR review → Document completeness review`

## OCR Engine & Supported Scripts
- **Engine:** `tesseract.js` (`v6.0.1`) running in a Web Worker (`client/src/lib/ocr/ocrService.js`).
- **Supported Language Modes:** `eng+ben` (Bengali + English), `ben` (Bengali), and `eng` (English).
- **Image Validation & Preprocessing:** `client/src/lib/ocr/imagePreprocessor.js` validates file presence, non-zero size, `<= 10 MB` size limit, and allowed formats (`JPEG`, `PNG`, `WebP`, `BMP`), with optional browser `<canvas>` grayscale + contrast normalization for printed text.

### Known OCR Limitations
1. **Printed Text Only:** Handwritten text, cursive signatures, skewed/folded paper, and blurry or low-light photographs may produce unreliable OCR output.
2. **Offline Language Data:** `tesseract.js` worker/core/traineddata files load via default worker configuration on first use; full offline OCR is **not** claimed until worker and `eng`/`ben` traineddata assets are locally cached and tested offline.
3. **No Auto-Verification:** Successful OCR sets a document's status to `needs_review`. Only an explicit operator save action transitions a document to `reviewed`.

## Document Completeness Validation
- `client/src/lib/documents/documentCompleteness.js` reads `requiredDocuments` dynamically from the active scheme configuration (`annapurnaYojana.v1.json`) without hardcoding scheme rules.
- Statuses: `not_uploaded`, `processing`, `needs_review`, `reviewed`, `missing`, `unable_to_process`.

## Privacy & Security Measures
- Images are held only as temporary browser `ObjectURL`s (`URL.createObjectURL`) and revoked immediately on replace, remove, or unmount.
- Extracted text, names, and document contents are never logged to `console`, never stored in `localStorage`/`IndexedDB`, and never echoed in error messages.
- No Aadhaar numbers, real citizen records, or real document images are used in tests or fixtures.

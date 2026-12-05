# Local Data Storage — IndexedDB (Dexie)

## Database & Schema (`client/src/lib/storage/db.js`)
- **Database Name:** `sohoj_seva_db`
- **Library:** `dexie` (`v4.0.11`)

### Versioned Schema & Migrations
- **Version 1:**
  - `sessions`: `&id, schemeId, status, updatedAt, createdAt`
  - `documents`: `&key, sessionId, docId, status, updatedAt` (`key = "${sessionId}::${docId}"`)
  - `preferences`: `&key, updatedAt`
- **Version 2 (Active):**
  - Adds `schemeVersion` index on `sessions` and backfills `schemeVersion: '1.0.0'` on any legacy v1 records during `.upgrade(...)`.

## What Is Stored Locally vs. Excluded
- **Stored:** Non-PII session reference (`SS-YYYYMMDD-XXXX`), scheme ID/version, workflow step, eligibility answers & evaluation result, operator draft edits, document metadata (`fileName`, `mimeType`, `status`, `extractedText`, `extractedName`, `ocrConfidence`), and local UI preferences.
- **Never Stored in IndexedDB:** Raw identity-document photographs/Blobs (`ObjectURL`s live only in temporary tab memory and are revoked on replace/remove/unmount), Aadhaar numbers, or bank account numbers.

## Privacy & Security Disclosures
- **Unencrypted Storage:** IndexedDB is unencrypted browser storage. Operators are notified in the UI (`SessionsPage`) that clearing browser data removes saved sessions, and that the prototype is not intended for unrestricted production storage of sensitive identity documents.
- **Deletion & Cleanup:** Deleting a session (`deleteSession`) transactionally deletes both the `sessions` record and all associated `documents` rows. Removing a single document (`deleteDocumentReview`) deletes its OCR text and metadata immediately.
- **Quota & Corruption Handling:** `classifyStorageError` surfaces clear messages for `QuotaExceededError` and `SecurityError`; `sanitizeSessionRecord` safely normalizes corrupted or partial records.

# Analytics Privacy & Safeguards — Stage 6

## Storage-Boundary PII Stripping
`listAnalyticsRecords()` in `client/src/lib/storage/sessionRepository.js` strips all sensitive and free-text fields (`extractedText`, `extractedName`, `fileName`, `operatorEdits`) before data ever reaches the analytics layer.

## Excluded Information
The Insights dashboard, CSV export, and PDF export **never** expose:
- Applicant names, Aadhaar numbers, Voter IDs, or mobile numbers
- Full OCR text or uploaded identity-document photographs
- Individual session IDs in aggregate exports (`sessionId: 'AGGREGATE-LOCAL'`)
- Demographic profiling or inferred sensitive attributes

## Small-Cohort Suppression
- Configurable `minCohortThreshold = 5` (`DEFAULT_MIN_COHORT_THRESHOLD`).
- When a filtered cohort contains `1` to `4` sessions, granular breakdowns (document issues, outcome splits, and trends) are suppressed to prevent inferring individual applicants.

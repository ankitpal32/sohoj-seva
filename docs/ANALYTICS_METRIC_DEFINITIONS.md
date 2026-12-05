# Analytics Metric Definitions — Stage 6

All metrics are computed deterministically by `client/src/lib/analytics/insightsAggregator.js` after deduplicating sessions by `id` and excluding orphan documents belonging to deleted sessions.

| Metric | Definition | Source Field(s) |
| :--- | :--- | :--- |
| **Total Assistance Sessions** | Count of unique local sessions matching active filters. | `sessions.id` |
| **Completed Eligibility Assessments** | Filtered sessions that have a non-null preliminary evaluation result. | `sessions.hasAssessmentResult` |
| **Assessments Awaiting Review** | Filtered sessions not yet evaluated OR evaluated as `incomplete_or_manual_review`. | `sessions.hasAssessmentResult`, `sessions.overallOutcome` |
| **Complete Document Checklists** | Filtered sessions where every required scheme document has status `reviewed`. | `documents.status === 'reviewed'` |
| **Sessions with Missing Documents** | Filtered sessions with at least one required document in `missing` or `not_uploaded` state. | `documents.status` |
| **Sessions Requiring Manual Review** | Filtered sessions with assessment outcome `incomplete_or_manual_review` OR any document in `needs_review` / `unable_to_process`. | `sessions.overallOutcome`, `documents.status` |
| **Operational Trends** | Daily buckets distinguishing `createdAt` (`sessionsCreated`) from `updatedAt` (`assessmentsCompleted`, `checklistsReady`, `pendingReview`). | `sessions.createdAt`, `sessions.updatedAt` |

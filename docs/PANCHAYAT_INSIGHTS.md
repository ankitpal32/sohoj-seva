# Panchayat Insights & Operational Analytics — Stage 6

## Purpose
The Panchayat Insights dashboard (`client/src/features/insights/InsightsPage.jsx`) helps Gram Panchayat and Jana Seva Kendra (JSK) operators monitor local help-desk preparedness, recurring document gaps, preliminary assessment outcomes, and workload trends.

## What Analytics Can Establish
- Volume of local assistance sessions created and preliminary assessments completed on this device.
- Which required scheme documents are most frequently missing, awaiting review, or failing OCR.
- Pending review workload over time (once `>= 5` sessions exist across 2+ dates).

## What Analytics Cannot Establish
- **Not Official Rejection Reasons:** Document-readiness issues observed at the help desk are pre-submission observations, not verified reasons for government application rejection.
- **Not Official Eligibility:** Preliminary assessment counts reflect local rule checks, not government-approved beneficiaries.
- **Not a Centralized Panchayat Dataset:** All Stage 6 metrics are computed strictly from local IndexedDB records on the operator's device.

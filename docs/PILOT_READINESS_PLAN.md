# Future Pilot Readiness Plan (Proposed)

> **Status:** Proposed plan for a future authorized Gram Panchayat or Jana Seva Kendra (JSK) pilot. **No field pilot or government integration has been conducted yet.**

## 1. Pilot Objectives
- Evaluate whether bilingual operator-assisted pre-checks, Bengali checklists, and offline session recovery reduce citizen repeat trips caused by missing or mismatched documents.

## 2. Required Permissions & Governance
- Written authorization from the hosting Gram Panchayat / Block Development Office (BDO) or authorized Jana Seva Kendra operator body.
- Explicit citizen verbal/written consent before using optional microphone input or temporary document preview.
- Clear signage at the help desk stating Sohoj Seva is an **independent assistance tool, not an official government portal**.

## 3. Operator Onboarding & Training
- 2-hour hands-on training using **synthetic demo data** (`SS-DEMO-*`) covering:
  1. Non-PII intake and manual-review handling.
  2. Capturing clear printed-text photos and correcting OCR errors.
  3. Interpreting name-comparison flags without rejecting citizens.
  4. Generating Bengali checklists and deleting local sessions at end-of-day if shared devices are used.

## 4. Device, Connectivity & Security Requirements
- **Devices:** Entry-level Android smartphone (`>= 4 GB RAM`, Chrome) or Panchayat desktop/laptop.
- **Connectivity:** Initial online load to cache PWA shell and local OCR assets; offline operation thereafter (online needed only for optional BHASHINI voice proxy).
- **Security Gate Before Real Citizen Data:** Independent security review, device-level screen lock/encryption, and clear data-retention/deletion SOP (because browser IndexedDB is unencrypted).

## 5. Proposed Success Metrics & Exit Criteria
- **Metrics:** Operator task completion time, checklist clarity feedback, OCR edit rate, and offline reliability.
- **Risk Register:** Shared-device data exposure (mitigate via end-of-day deletion), OCR misreads on poor lighting (mitigate via mandatory operator review), and operator over-reliance (mitigate via non-verification notices).
- **Exit Criteria:** Pilot concludes after 2 weeks of supervised evaluation with documented operator feedback and zero unresolved privacy incidents.

# Jury Q&A Preparation — Sohoj Seva (সহজ সেবা)

1. **Why is this problem important?**  
   Rural citizens often lose daily wages making multiple trips to Panchayat offices or JSKs because a single missing document or spelling mismatch delays their application. Catching readiness gaps *before* formal portal submission saves time for both citizens and operators.

2. **Why is this different from a generic scheme chatbot?**  
   Sohoj Seva does not generate unverified answers with an LLM. It uses deterministic, versioned JSON rules traced to official notifications, integrates local OCR + cross-document name comparison, and outputs a printable Bengali checklist and editable preparation draft.

3. **How does the eligibility engine work?**  
   `eligibilityEvaluator.js` evaluates answers against `annapurnaYojana.v1.json` (`v1.0.0`, effective June 1, 2026) and outputs three honest states: *Preliminary Conditions Satisfied*, *Potentially Not Eligible*, or *Incomplete / Manual Verification Required*. Missing or `"unsure"` answers never convert into a pass.

4. **How do you handle incorrect OCR?**  
   OCR (`tesseract.js`, `eng+ben`) is strictly an assistant for printed text. Successful OCR always sets the document status to `needs_review`—never `verified`—and provides an editable text box where the operator must review and save before completeness is satisfied.

5. **How do you detect possible name variations?**  
   `nameComparator.js` normalizes Bengali Unicode (`NFC`, nukta/zero-width cleanup) and English casing/honorifics, then computes fuzzy token similarity with configurable thresholds (`0.85` / `0.60`). Cross-script pairs (`bn` vs `en`) are flagged for manual review rather than guessed, and differences never auto-reject an application.

6. **Can the system work without internet?**  
   Yes, for all core workflows. The production build precaches the app shell, `Noto Sans Bengali` fonts, and local Tesseract.js worker/WASM/`eng`+`ben` traineddata (`dist/sw.js`), and stores sessions in Dexie IndexedDB. Only the optional BHASHINI voice proxy requires internet. *(Note: Live Chrome DevTools offline emulation was not run in this environment.)*

7. **How do you protect citizen information?**  
   We never ask for Aadhaar numbers, never store raw ID photographs in IndexedDB, never log OCR text or audio, and strip all text/names at the analytics boundary (`listAnalyticsRecords`) with `< 5` small-cohort suppression. We also openly disclose that browser IndexedDB is unencrypted.

8. **Does Sohoj Seva submit official government applications?**  
   No. Every screen and PDF clearly states it is an independent prototype / preparation draft, and directs citizens to `socialregistry.wb.gov.in` or authorized offices.

9. **How do you verify scheme rules?**  
   Every rule in `annapurnaYojana.v1.json` cites `wb.gov.in` / Notification No. `2411-WCD/O/AB-4/2026` and a verification date (`2026-12-05`). Unverifiable conditions are marked for manual review.

10. **What are the current limitations?**  
    Single scheme (`annapurna-yojana`), printed-text OCR scope, unencrypted IndexedDB, no live BHASHINI credentials in the repo, and live browser/Android interactive QA pending host Chrome availability.

11. **How could this be expanded after the hackathon?**  
    Add more West Bengal scheme JSON files without changing engine code, run the proposed 2-week supervised Panchayat/JSK pilot (`PILOT_READINESS_PLAN.md`), and add opt-in aggregate sync only after independent security review.

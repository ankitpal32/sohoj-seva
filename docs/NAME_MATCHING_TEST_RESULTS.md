# Name-Matching Test Results — Stage 3

**Test Date:** `2026-12-05`  
**Test Suite:** `client/src/lib/documents/__tests__/nameComparator.test.js` (Vitest)

## Executed Tests
All 9 automated tests in `nameComparator.test.js` passed:
1. **English Normalization:** Strips case, punctuation, extra spaces, and common honorifics (`Smt.  Rima   Das-Roy!!` -> `rima das roy`).
2. **Bengali Unicode Normalization:** Normalizes decomposed nukta sequences (`\u09AF\u09BC` -> `য়`), removes zero-width characters (`\u200B`), and collapses whitespace.
3. **Strong Similarity (English):** `Smt. Ananya Chatterjee` vs `Ananya Chatterjee` -> `strong_similarity` (`>= 0.85`).
4. **Strong Similarity (Bengali):** `অঞ্জলি মণ্ডল` vs `অঞ্জলি   মণ্ডল` -> `strong_similarity` (`1.0`).
5. **Possible Spelling Variation:** `Reema Mandal` vs `Rima Mondal` -> `possible_variation` (`0.60 <= score < 0.85`).
6. **Significant Difference:** `Sujata Sarkar` vs `Pratima Banerjee` -> `significant_difference` (`< 0.60`).
7. **Insufficient Text & Cross-Script Guard:** Single-character input and cross-script pairs (`রীমা দাস` vs `Rima Das`) return `insufficient_text` (`scriptMismatch: true`) for manual review rather than guessing.
8. **Configurable Thresholds:** Verified custom `strongThreshold` and `variationThreshold` override default classification.
9. **Scheme-Driven Pairwise Comparison:** Verified `compareDocumentNames` pairs extracted names across `annapurnaYojana.v1.json` documents that support name extraction.

## Safeguards
- Similarity scores are supporting indicators only.
- A similar name is not proof of identity, and a spelling difference never triggers automatic rejection.

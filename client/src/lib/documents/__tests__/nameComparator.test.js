import { describe, expect, it } from 'vitest';
import { getSchemeConfig } from '../../eligibility/schemeLoader';
import {
  NAME_COMPARISON_OUTCOMES,
  compareDocumentNames,
  compareNames,
  normalizeBengaliName,
  normalizeEnglishName,
} from '../nameComparator';

describe('Name Comparison Engine', () => {
  it('normalizes English case, punctuation, extra spaces, and honorifics', () => {
    expect(normalizeEnglishName('  Smt.  Rima   Das-Roy!! ')).toBe('rima das roy');
  });

  it('normalizes Bengali Unicode decomposed nukta and whitespace', () => {
    const decomposed = 'জ\u09AF\u09BCন্তী   মণ্ডল\u200B';
    const composed = 'জয়ন্তী মণ্ডল';
    expect(normalizeBengaliName(decomposed)).toBe(normalizeBengaliName(composed));
  });

  it('identifies strong textual similarity for matching English synthetic names', () => {
    const res = compareNames('Smt. Ananya Chatterjee', 'Ananya Chatterjee');
    expect(res.outcome).toBe(NAME_COMPARISON_OUTCOMES.STRONG_SIMILARITY);
    expect(res.similarity).toBeGreaterThanOrEqual(0.85);
  });

  it('identifies strong textual similarity for matching Bengali synthetic names', () => {
    const res = compareNames('অঞ্জলি মণ্ডল', 'অঞ্জলি   মণ্ডল');
    expect(res.outcome).toBe(NAME_COMPARISON_OUTCOMES.STRONG_SIMILARITY);
    expect(res.similarity).toBe(1);
  });

  it('identifies possible spelling variations for minor differences', () => {
    const res = compareNames('Reema Mandal', 'Rima Mondal');
    expect(res.outcome).toBe(NAME_COMPARISON_OUTCOMES.POSSIBLE_VARIATION);
    expect(res.similarity).toBeGreaterThanOrEqual(0.6);
    expect(res.similarity).toBeLessThan(0.85);
  });

  it('identifies significant difference for genuinely different synthetic names', () => {
    const res = compareNames('Sujata Sarkar', 'Pratima Banerjee');
    expect(res.outcome).toBe(NAME_COMPARISON_OUTCOMES.SIGNIFICANT_DIFFERENCE);
    expect(res.similarity).toBeLessThan(0.6);
  });

  it('returns insufficient_text when text is missing or scripts differ without transliteration', () => {
    const emptyRes = compareNames('A', 'Rima Das');
    expect(emptyRes.outcome).toBe(NAME_COMPARISON_OUTCOMES.INSUFFICIENT_TEXT);

    const crossScript = compareNames('রীমা দাস', 'Rima Das');
    expect(crossScript.outcome).toBe(NAME_COMPARISON_OUTCOMES.INSUFFICIENT_TEXT);
    expect(crossScript.scriptMismatch).toBe(true);
  });

  it('supports configurable similarity thresholds', () => {
    const strict = compareNames('Reema Das', 'Rima Das', {
      strongThreshold: 0.98,
      variationThreshold: 0.9,
    });
    expect(strict.outcome).toBe(NAME_COMPARISON_OUTCOMES.SIGNIFICANT_DIFFERENCE);
  });

  it('compares extracted names across scheme documents', () => {
    const schemeConfig = getSchemeConfig('annapurna-yojana', '1.0.0');
    const comparisons = compareDocumentNames(
      {
        aadhaar: { extractedName: 'Rima Mondal' },
        epic: { extractedName: 'Reema Mandal' },
        bank_passbook: { extractedName: 'Rima Mondal' },
      },
      schemeConfig
    );

    expect(comparisons).toHaveLength(3);
  });
});

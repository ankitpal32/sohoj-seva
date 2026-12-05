import { describe, expect, it } from 'vitest';
import { getSchemeConfig, listSchemeCatalog } from '../schemeLoader';

describe('Multi-Scheme Catalog & Isolation (Annapurna, MKSN, Bharosha)', () => {
  it('registers all three schemes in the catalog with valid bilingual metadata and HTTPS sources', () => {
    const catalog = listSchemeCatalog();
    expect(catalog.map((s) => s.schemeId)).toEqual([
      'annapurna-yojana',
      'mksn',
      'bharosha',
    ]);

    for (const scheme of catalog) {
      expect(scheme.name.en).toBeTruthy();
      expect(scheme.name.bn).toBeTruthy();
      expect(scheme.benefitSummary.en).toBeTruthy();
      expect(scheme.benefitSummary.bn).toBeTruthy();
      expect(scheme.verifiedOn).toBeTruthy();
      expect(scheme.effectiveDate).toBeTruthy();
      expect(scheme.sources.infoUrl.startsWith('https://')).toBe(true);
    }
  });

  it('keeps MKSN as information-only/manual-review with two separate benefit components and no Annapurna rules', () => {
    const mksn = getSchemeConfig('mksn', '1.0.0');
    expect(mksn.assessmentMode).toBe('info_only_manual_review');
    expect(mksn.conditions).toBeUndefined();
    expect(mksn.components).toHaveLength(2);
    expect(mksn.components[0].benefit.en).toContain('4,000');
    expect(mksn.components[0].benefit.en).toContain('6,000');
    expect(mksn.components[0].benefit.en).toContain('40 decimals');
    expect(mksn.components[1].benefit.en).toContain('3,000');
    expect(mksn.components[1].title.en).toContain('PM-KISAN');
  });

  it('keeps Bharosha scheduled for 2027-01-01 with 21-45 age, ₹1,500/₹2,000 tiers, SIR manual review, and no Annapurna rules', () => {
    const bharosha = getSchemeConfig('bharosha', '1.0.0');
    expect(bharosha.assessmentMode).toBe('info_only_manual_review');
    expect(bharosha.conditions).toBeUndefined();
    expect(bharosha.effectiveDate).toBe('2027-01-01');
    expect(bharosha.beneficiaryCategory.en).toContain('21–45');
    expect(bharosha.components).toHaveLength(2);
    expect(bharosha.components[0].benefit.en).toContain('1,500');
    expect(bharosha.components[1].benefit.en).toContain('2,000');
    expect(
      bharosha.uncertainOrManualReview.some((item) => item.en.includes('SIR'))
    ).toBe(true);
  });

  it('preserves Annapurna Yojana rule_based preliminary assessment mode', () => {
    const annapurna = getSchemeConfig('annapurna-yojana', '1.0.0');
    expect(annapurna.assessmentMode).toBe('rule_based');
    expect(annapurna.conditions.length).toBeGreaterThanOrEqual(4);
  });
});

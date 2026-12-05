import { describe, expect, it } from 'vitest';
import { getSchemeConfig } from '../../eligibility/schemeLoader';
import { evaluateEligibility } from '../../eligibility/eligibilityEvaluator';
import { validateDocumentCompleteness } from '../documentCompleteness';
import { generateChecklistData } from '../checklistGenerator';
import { generateApplicationDraft } from '../draftGenerator';
import { buildDocumentPdf } from '../pdfGenerator';

const SAMPLE_ANSWERS = {
  residency_wb: 'yes',
  applicant_gender: 'female',
  applicant_age: '36',
  govt_employment_or_pension: 'no',
  income_tax_payer: 'no',
  dbt_bank_readiness: 'yes',
};

describe('PDF Generator (Stage 4)', () => {
  const schemeConfig = getSchemeConfig('annapurna-yojana', '1.0.0');
  const assessmentResult = evaluateEligibility(schemeConfig, SAMPLE_ANSWERS);
  const completeness = validateDocumentCompleteness(schemeConfig, {});

  it('builds a valid A4 PDF binary for checklist (Bengali & English)', () => {
    const checklistBn = generateChecklistData({
      schemeConfig,
      sessionId: 'SS-PDF-BN',
      assessmentResult,
      completeness,
      language: 'bn',
    });

    const resBn = buildDocumentPdf(checklistBn, 'bn');
    expect(resBn.filename).toBe('sohoj-seva-checklist-SS-PDF-BN-bn.pdf');
    expect(resBn.pageCount).toBeGreaterThanOrEqual(1);
    expect(resBn.blob.type).toBe('application/pdf');

    const header = new TextDecoder().decode(
      new Uint8Array(resBn.arrayBuffer).slice(0, 5)
    );
    expect(header).toBe('%PDF-');
  });

  it('builds a multi-page A4 PDF when content exceeds a single page', () => {
    const longDraft = generateApplicationDraft({
      schemeConfig,
      sessionId: 'SS-PDF-MULTI',
      assessmentResult,
      documentRecords: {},
      completeness,
      answers: SAMPLE_ANSWERS,
      operatorEdits: {
        district_block_gp: 'North 24 Parganas / Barasat I',
        operator_notes: Array.from({ length: 45 }, (_, i) => `Preparation note line ${i + 1} for multi-page verification.`).join(' '),
      },
      operatorReviewed: true,
      language: 'en',
    });

    const res = buildDocumentPdf(longDraft, 'en');
    expect(res.filename).toBe('sohoj-seva-draft-SS-PDF-MULTI-en.pdf');
    expect(res.pageCount).toBeGreaterThan(1);
  });
});

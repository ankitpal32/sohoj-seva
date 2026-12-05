import { describe, expect, it } from 'vitest';
import { getSchemeConfig } from '../../eligibility/schemeLoader';
import { evaluateEligibility } from '../../eligibility/eligibilityEvaluator';
import { validateDocumentCompleteness } from '../documentCompleteness';
import { DOCUMENT_STATUSES } from '../documentStatuses';
import { generateApplicationDraft } from '../draftGenerator';

const SAMPLE_ANSWERS = {
  residency_wb: 'yes',
  applicant_gender: 'female',
  applicant_age: '42',
  govt_employment_or_pension: 'no',
  income_tax_payer: 'no',
  dbt_bank_readiness: 'yes',
};

describe('Application Draft Generator (Stage 4)', () => {
  const schemeConfig = getSchemeConfig('annapurna-yojana', '1.0.0');
  const assessmentResult = evaluateEligibility(schemeConfig, SAMPLE_ANSWERS);

  it('marks OCR-extracted values, operator edits, and missing fields with provenance', () => {
    const docRecords = {
      aadhaar: {
        hasFile: true,
        status: DOCUMENT_STATUSES.NEEDS_REVIEW,
        extractedName: 'অঞ্জলি মণ্ডল',
      },
      epic: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      bank_passbook: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      mobile_photo: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
    };
    const completeness = validateDocumentCompleteness(schemeConfig, docRecords);

    const draft = generateApplicationDraft({
      schemeConfig,
      sessionId: 'SS-DRAFT-1',
      assessmentResult,
      documentRecords: docRecords,
      completeness,
      answers: SAMPLE_ANSWERS,
      operatorEdits: {
        district_block_gp: 'দক্ষিণ ২৪ পরগনা / বারুইপুর',
      },
      operatorReviewed: false,
      language: 'bn',
    });

    expect(draft.branding.draftBanner).toContain('সরকারি আবেদনপত্র নয়');

    const nameField = draft.fields.find((f) => f.id === 'applicant_name');
    expect(nameField.value).toBe('অঞ্জলি মণ্ডল');
    expect(nameField.provenance).toBe('ocr_extracted');
    expect(nameField.isUnconfirmed).toBe(true);

    const blockField = draft.fields.find((f) => f.id === 'district_block_gp');
    expect(blockField.provenance).toBe('operator_edited');

    const ageField = draft.fields.find((f) => f.id === 'applicant_age');
    expect(ageField.value).toBe('42');
    expect(ageField.provenance).toBe('operator_input');

    expect(draft.status).toBe('requires_manual_review');
  });

  it('transitions to draft_generated only when complete and operatorReviewed is true', () => {
    const docRecords = {
      aadhaar: {
        hasFile: true,
        status: DOCUMENT_STATUSES.REVIEWED,
        extractedName: 'Rima Mondal',
      },
      epic: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      bank_passbook: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      mobile_photo: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
    };
    const completeness = validateDocumentCompleteness(schemeConfig, docRecords);

    const draft = generateApplicationDraft({
      schemeConfig,
      sessionId: 'SS-DRAFT-2',
      assessmentResult,
      documentRecords: docRecords,
      completeness,
      answers: SAMPLE_ANSWERS,
      operatorEdits: { district_block_gp: 'Hooghly / Chinsurah' },
      operatorReviewed: true,
      language: 'en',
    });

    expect(draft.branding.draftBanner).toBe(
      'PREPARATION DRAFT — NOT AN OFFICIAL GOVERNMENT APPLICATION'
    );
    expect(draft.status).toBe('draft_generated');
    expect(draft.missingRequiredCount).toBe(0);
  });

  it('flags incomplete_information when required fields are missing and never invents data', () => {
    const completeness = validateDocumentCompleteness(schemeConfig, {});
    const draft = generateApplicationDraft({
      schemeConfig,
      sessionId: 'SS-EMPTY',
      assessmentResult: null,
      documentRecords: {},
      completeness,
      answers: {},
      operatorEdits: {},
      operatorReviewed: false,
      language: 'en',
    });

    expect(draft.status).toBe('incomplete_information');
    expect(draft.missingRequiredCount).toBeGreaterThan(0);
    const nameField = draft.fields.find((f) => f.id === 'applicant_name');
    expect(nameField.isMissing).toBe(true);
    expect(nameField.value).toBe('');
  });
});

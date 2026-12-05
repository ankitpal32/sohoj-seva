import { describe, expect, it } from 'vitest';
import { getSchemeConfig } from '../../eligibility/schemeLoader';
import { evaluateEligibility } from '../../eligibility/eligibilityEvaluator';
import { validateDocumentCompleteness } from '../documentCompleteness';
import { DOCUMENT_STATUSES } from '../documentStatuses';
import { generateChecklistData } from '../checklistGenerator';

const FULL_ANSWERS = {
  residency_wb: 'yes',
  applicant_gender: 'female',
  applicant_age: '34',
  govt_employment_or_pension: 'no',
  income_tax_payer: 'no',
  dbt_bank_readiness: 'yes',
};

describe('Checklist Generator (Stage 4)', () => {
  const schemeConfig = getSchemeConfig('annapurna-yojana', '1.0.0');
  const assessmentResult = evaluateEligibility(schemeConfig, FULL_ANSWERS);

  it('generates Bengali checklist with branding, disclaimer, and next steps', () => {
    const completeness = validateDocumentCompleteness(schemeConfig, {
      aadhaar: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      epic: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      bank_passbook: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      mobile_photo: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
    });

    const checklist = generateChecklistData({
      schemeConfig,
      sessionId: 'SS-20261205-TEST',
      assessmentResult,
      completeness,
      language: 'bn',
      generatedAt: '2026-12-05T10:00:00Z',
    });

    expect(checklist.language).toBe('bn');
    expect(checklist.status).toBe('ready_for_review');
    expect(checklist.schemeName).toBe('অন্নপূর্ণা যোজনা');
    expect(checklist.branding.disclaimer).toContain('সরকারি পোর্টাল');
    expect(checklist.missingDocuments).toHaveLength(0);
    expect(checklist.nextStepsOperator.length).toBeGreaterThan(0);
    expect(checklist.nextStepsCitizen.length).toBeGreaterThan(0);
  });

  it('generates English checklist and flags missing & manual-review documents', () => {
    const completeness = validateDocumentCompleteness(schemeConfig, {
      aadhaar: { hasFile: true, status: DOCUMENT_STATUSES.NEEDS_REVIEW },
      epic: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
    });

    const checklist = generateChecklistData({
      schemeConfig,
      sessionId: 'SS-20261205-TEST',
      assessmentResult,
      completeness,
      language: 'en',
      generatedAt: '2026-12-05T10:00:00Z',
    });

    expect(checklist.language).toBe('en');
    expect(checklist.status).toBe('incomplete_information');
    expect(checklist.missingDocuments.map((d) => d.id)).toEqual([
      'bank_passbook',
      'mobile_photo',
    ]);
    expect(checklist.manualReviewDocuments.map((d) => d.id)).toEqual([
      'aadhaar',
    ]);
  });

  it('adapts to arbitrary scheme configuration changes without hardcoding', () => {
    const customScheme = {
      schemeId: 'custom-scheme',
      version: '2.0.0',
      name: { en: 'Custom Scheme', bn: 'কাস্টম প্রকল্প' },
      requiredDocuments: [
        { id: 'ration_card', required: true, label: { en: 'Ration Card', bn: 'রেশন কার্ড' } },
      ],
      conditions: [],
    };
    const completeness = validateDocumentCompleteness(customScheme, {});
    const checklist = generateChecklistData({
      schemeConfig: customScheme,
      sessionId: 'SS-CUSTOM',
      assessmentResult: null,
      completeness,
      language: 'en',
    });

    expect(checklist.schemeName).toBe('Custom Scheme');
    expect(checklist.requiredDocuments).toHaveLength(1);
    expect(checklist.missingDocuments[0].id).toBe('ration_card');
  });
});

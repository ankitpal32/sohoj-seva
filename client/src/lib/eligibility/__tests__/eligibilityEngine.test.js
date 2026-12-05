import { describe, expect, it } from 'vitest';
import {
  getAvailableSchemeVersions,
  getSchemeConfig,
} from '../schemeLoader';
import { validateAllAnswers, validateSchemeConfig } from '../schemaValidator';
import {
  ASSESSMENT_OUTCOMES,
  CONDITION_STATUSES,
  evaluateEligibility,
} from '../eligibilityEvaluator';
import {
  formatApplicantAnswer,
  getOutcomePresentation,
} from '../resultExplainer';

const VALID_ANSWERS = {
  residency_wb: 'yes',
  applicant_gender: 'female',
  applicant_age: '35',
  govt_employment_or_pension: 'no',
  income_tax_payer: 'no',
  dbt_bank_readiness: 'yes',
};

describe('Annapurna Yojana Eligibility Engine (Stage 2)', () => {
  const config = getSchemeConfig('annapurna-yojana', '1.0.0');

  it('loads and validates versioned scheme configuration', () => {
    expect(config.schemeId).toBe('annapurna-yojana');
    expect(config.version).toBe('1.0.0');
    expect(getAvailableSchemeVersions('annapurna-yojana')).toContain('1.0.0');
    expect(validateSchemeConfig(config).valid).toBe(true);
  });

  it('rejects malformed or unversioned scheme configurations', () => {
    const badVersion = { ...config, version: 'v1' };
    expect(validateSchemeConfig(badVersion).valid).toBe(false);

    const missingBnLabel = {
      ...config,
      conditions: [
        {
          ...config.conditions[0],
          label: { en: 'Only English', bn: '' },
        },
      ],
    };
    expect(validateSchemeConfig(missingBnLabel).valid).toBe(false);
    expect(() => evaluateEligibility(badVersion, VALID_ANSWERS)).toThrow();
  });

  it('evaluates all conditions satisfied as preliminary_eligible', () => {
    const result = evaluateEligibility(config, VALID_ANSWERS);
    expect(result.overallOutcome).toBe(
      ASSESSMENT_OUTCOMES.PRELIMINARY_ELIGIBLE
    );
    expect(result.summary.passed).toBe(6);
    expect(result.summary.failed).toBe(0);
    expect(result.summary.missing).toBe(0);
    expect(result.summary.manualReview).toBe(0);
  });

  it('marks age below specified range (24) as potentially_ineligible', () => {
    const result = evaluateEligibility(config, {
      ...VALID_ANSWERS,
      applicant_age: '24',
    });
    expect(result.overallOutcome).toBe(
      ASSESSMENT_OUTCOMES.POTENTIALLY_INELIGIBLE
    );
    const ageResult = result.conditionResults.find(
      (c) => c.conditionId === 'applicant_age'
    );
    expect(ageResult.status).toBe(CONDITION_STATUSES.FAIL);
    expect(ageResult.reasonCode).toBe('AGE_OUT_OF_RANGE');
  });

  it('marks age above specified range (61) as potentially_ineligible', () => {
    const result = evaluateEligibility(config, {
      ...VALID_ANSWERS,
      applicant_age: '61',
    });
    expect(result.overallOutcome).toBe(
      ASSESSMENT_OUTCOMES.POTENTIALLY_INELIGIBLE
    );
    const ageResult = result.conditionResults.find(
      (c) => c.conditionId === 'applicant_age'
    );
    expect(ageResult.status).toBe(CONDITION_STATUSES.FAIL);
  });

  it('marks non-West Bengal residency as potentially_ineligible', () => {
    const result = evaluateEligibility(config, {
      ...VALID_ANSWERS,
      residency_wb: 'no',
    });
    expect(result.overallOutcome).toBe(
      ASSESSMENT_OUTCOMES.POTENTIALLY_INELIGIBLE
    );
    const residency = result.conditionResults.find(
      (c) => c.conditionId === 'residency_wb'
    );
    expect(residency.status).toBe(CONDITION_STATUSES.FAIL);
    expect(residency.reasonCode).toBe('NON_WB_RESIDENT');
  });

  it('marks restricted government employment or pension as potentially_ineligible', () => {
    const result = evaluateEligibility(config, {
      ...VALID_ANSWERS,
      govt_employment_or_pension: 'yes',
    });
    expect(result.overallOutcome).toBe(
      ASSESSMENT_OUTCOMES.POTENTIALLY_INELIGIBLE
    );
    const emp = result.conditionResults.find(
      (c) => c.conditionId === 'govt_employment_or_pension'
    );
    expect(emp.status).toBe(CONDITION_STATUSES.FAIL);
    expect(emp.reasonCode).toBe('RESTRICTED_GOVT_EMPLOYMENT_OR_PENSION');
  });

  it('marks income-tax payer as potentially_ineligible', () => {
    const result = evaluateEligibility(config, {
      ...VALID_ANSWERS,
      income_tax_payer: 'yes',
    });
    expect(result.overallOutcome).toBe(
      ASSESSMENT_OUTCOMES.POTENTIALLY_INELIGIBLE
    );
    const tax = result.conditionResults.find(
      (c) => c.conditionId === 'income_tax_payer'
    );
    expect(tax.status).toBe(CONDITION_STATUSES.FAIL);
    expect(tax.reasonCode).toBe('INCOME_TAX_PAYER_EXCLUDED');
  });

  it('never converts missing answers into a pass', () => {
    const partial = { ...VALID_ANSWERS };
    delete partial.income_tax_payer;

    const validation = validateAllAnswers(config, partial);
    expect(validation.valid).toBe(false);
    expect(validation.errorsByCondition.income_tax_payer).toBe('missing');

    const result = evaluateEligibility(config, partial);
    expect(result.overallOutcome).toBe(
      ASSESSMENT_OUTCOMES.INCOMPLETE_OR_MANUAL_REVIEW
    );
    const tax = result.conditionResults.find(
      (c) => c.conditionId === 'income_tax_payer'
    );
    expect(tax.status).toBe(CONDITION_STATUSES.MISSING);
  });

  it('rejects invalid answers without treating them as pass', () => {
    const invalidAnswers = {
      ...VALID_ANSWERS,
      applicant_age: 'abc',
      residency_wb: 'maybe_invalid',
    };

    const validation = validateAllAnswers(config, invalidAnswers);
    expect(validation.valid).toBe(false);
    expect(validation.errorsByCondition.applicant_age).toBe('invalid');
    expect(validation.errorsByCondition.residency_wb).toBe('invalid');

    const result = evaluateEligibility(config, invalidAnswers);
    expect(result.overallOutcome).toBe(
      ASSESSMENT_OUTCOMES.INCOMPLETE_OR_MANUAL_REVIEW
    );
    expect(result.summary.invalid).toBe(2);
  });

  it('routes uncertain or unverified conditions to manual_review', () => {
    const result = evaluateEligibility(config, {
      ...VALID_ANSWERS,
      govt_employment_or_pension: 'unsure',
      dbt_bank_readiness: 'no',
    });
    expect(result.overallOutcome).toBe(
      ASSESSMENT_OUTCOMES.INCOMPLETE_OR_MANUAL_REVIEW
    );
    expect(result.summary.manualReview).toBe(2);
  });

  it('provides Bengali and English labels, explanations, and formatted answers', () => {
    const result = evaluateEligibility(config, VALID_ANSWERS);
    for (const item of result.conditionResults) {
      expect(item.conditionName.en).toBeTruthy();
      expect(item.conditionName.bn).toBeTruthy();
      expect(item.explanation.en).toBeTruthy();
      expect(item.explanation.bn).toBeTruthy();
      expect(formatApplicantAnswer(item, 'en')).toBeTruthy();
      expect(formatApplicantAnswer(item, 'bn')).toBeTruthy();
    }

    const enOutcome = getOutcomePresentation(result.overallOutcome, 'en');
    const bnOutcome = getOutcomePresentation(result.overallOutcome, 'bn');
    expect(enOutcome.title).toContain('Preliminary');
    expect(bnOutcome.title).toContain('প্রাথমিক');
  });
});

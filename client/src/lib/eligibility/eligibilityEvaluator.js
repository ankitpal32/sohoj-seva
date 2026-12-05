import { validateConditionAnswer, validateSchemeConfig } from './schemaValidator';

export const ASSESSMENT_OUTCOMES = {
  PRELIMINARY_ELIGIBLE: 'preliminary_eligible',
  POTENTIALLY_INELIGIBLE: 'potentially_ineligible',
  INCOMPLETE_OR_MANUAL_REVIEW: 'incomplete_or_manual_review',
};

export const CONDITION_STATUSES = {
  PASS: 'pass',
  FAIL: 'fail',
  MISSING: 'missing',
  INVALID: 'invalid',
  MANUAL_REVIEW: 'manual_review',
};

function evaluateSingleCondition(condition, rawAnswer) {
  const validation = validateConditionAnswer(condition, rawAnswer);

  if (validation.status === 'missing') {
    return {
      status: CONDITION_STATUSES.MISSING,
      parsedValue: null,
    };
  }

  if (validation.status === 'invalid') {
    return {
      status: CONDITION_STATUSES.INVALID,
      parsedValue: null,
    };
  }

  const value = validation.parsedValue;
  const rule = condition.rule || {};

  if (condition.type === 'number_range') {
    const inRange = value >= rule.min && value <= rule.max;
    return {
      status: inRange ? CONDITION_STATUSES.PASS : CONDITION_STATUSES.FAIL,
      parsedValue: value,
    };
  }

  if (condition.type === 'enum_equals') {
    if (Array.isArray(rule.manualReviewValues) && rule.manualReviewValues.includes(value)) {
      return {
        status: CONDITION_STATUSES.MANUAL_REVIEW,
        parsedValue: value,
      };
    }
    return {
      status: value === rule.expected ? CONDITION_STATUSES.PASS : CONDITION_STATUSES.FAIL,
      parsedValue: value,
    };
  }

  if (condition.type === 'manual_review_check') {
    if (Array.isArray(rule.passValues) && rule.passValues.includes(value)) {
      return {
        status: CONDITION_STATUSES.PASS,
        parsedValue: value,
      };
    }
    return {
      status: CONDITION_STATUSES.MANUAL_REVIEW,
      parsedValue: value,
    };
  }

  return {
    status: CONDITION_STATUSES.MANUAL_REVIEW,
    parsedValue: value,
  };
}

/**
 * Pure, deterministic preliminary eligibility evaluator.
 * Never converts missing or invalid answers into a pass.
 *
 * @param {object} schemeConfig - Validated scheme configuration object
 * @param {Record<string, unknown>} answers - Map of conditionId -> answer
 * @returns {object} Complete explainable assessment result
 */
export function evaluateEligibility(schemeConfig, answers = {}) {
  const configValidation = validateSchemeConfig(schemeConfig);
  if (!configValidation.valid) {
    throw new Error(
      `Cannot evaluate invalid scheme configuration: ${configValidation.errors.join('; ')}`
    );
  }

  const orderedConditions = [...schemeConfig.conditions].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );

  const summary = {
    total: orderedConditions.length,
    passed: 0,
    failed: 0,
    missing: 0,
    invalid: 0,
    manualReview: 0,
  };

  const conditionResults = orderedConditions.map((condition) => {
    const rawAnswer = answers?.[condition.id];
    const { status, parsedValue } = evaluateSingleCondition(condition, rawAnswer);

    if (status === CONDITION_STATUSES.PASS) summary.passed += 1;
    else if (status === CONDITION_STATUSES.FAIL) summary.failed += 1;
    else if (status === CONDITION_STATUSES.MISSING) summary.missing += 1;
    else if (status === CONDITION_STATUSES.INVALID) summary.invalid += 1;
    else if (status === CONDITION_STATUSES.MANUAL_REVIEW) summary.manualReview += 1;

    return {
      conditionId: condition.id,
      conditionName: condition.label,
      rawAnswer: rawAnswer ?? null,
      parsedValue,
      options: condition.options || null,
      status,
      reasonCode: condition.reasonCodes?.[status] || status.toUpperCase(),
      explanation: condition.explanations[status],
      source: condition.source || null,
    };
  });

  let overallOutcome = ASSESSMENT_OUTCOMES.PRELIMINARY_ELIGIBLE;
  if (summary.failed > 0) {
    overallOutcome = ASSESSMENT_OUTCOMES.POTENTIALLY_INELIGIBLE;
  } else if (summary.missing > 0 || summary.invalid > 0 || summary.manualReview > 0) {
    overallOutcome = ASSESSMENT_OUTCOMES.INCOMPLETE_OR_MANUAL_REVIEW;
  }

  return {
    schemeId: schemeConfig.schemeId,
    schemeVersion: schemeConfig.version,
    effectiveDate: schemeConfig.effectiveDate || null,
    verifiedOn: schemeConfig.verifiedOn || null,
    overallOutcome,
    summary,
    conditionResults,
  };
}

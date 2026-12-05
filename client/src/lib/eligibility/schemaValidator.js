const VALID_CONDITION_TYPES = new Set([
  'enum_equals',
  'number_range',
  'manual_review_check',
]);

const REQUIRED_EXPLANATION_KEYS = [
  'pass',
  'fail',
  'missing',
  'invalid',
  'manual_review',
];

function isLocalizedPair(obj) {
  return (
    Boolean(obj) &&
    typeof obj === 'object' &&
    typeof obj.en === 'string' &&
    obj.en.trim().length > 0 &&
    typeof obj.bn === 'string' &&
    obj.bn.trim().length > 0
  );
}

/**
 * Validates a versioned scheme configuration object before use.
 * @param {object} config
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateSchemeConfig(config) {
  const errors = [];

  if (!config || typeof config !== 'object') {
    return { valid: false, errors: ['Scheme configuration must be an object.'] };
  }

  if (typeof config.schemeId !== 'string' || !config.schemeId.trim()) {
    errors.push('Missing or invalid schemeId.');
  }

  if (
    typeof config.version !== 'string' ||
    !/^\d+\.\d+\.\d+$/.test(config.version)
  ) {
    errors.push('Missing or invalid semantic version (expected X.Y.Z).');
  }

  if (!isLocalizedPair(config.name)) {
    errors.push('Missing bilingual scheme name (en/bn).');
  }

  if (config.assessmentMode === 'info_only_manual_review') {
    if (!isLocalizedPair(config.benefitSummary)) {
      errors.push('Info-only scheme must define bilingual benefitSummary.');
    }
    if (!isLocalizedPair(config.description)) {
      errors.push('Info-only scheme must define bilingual description.');
    }
    if (!config.sources || typeof config.sources.infoUrl !== 'string') {
      errors.push('Info-only scheme must define sources.infoUrl.');
    }
    return { valid: errors.length === 0, errors };
  }

  if (!Array.isArray(config.conditions) || config.conditions.length === 0) {
    errors.push('Scheme configuration must define at least one condition.');
    return { valid: false, errors };
  }

  const seenIds = new Set();

  for (const condition of config.conditions) {
    if (!condition || typeof condition !== 'object') {
      errors.push('Condition entry must be an object.');
      continue;
    }

    if (typeof condition.id !== 'string' || !condition.id.trim()) {
      errors.push('Condition is missing a valid id.');
    } else if (seenIds.has(condition.id)) {
      errors.push(`Duplicate condition id: ${condition.id}`);
    } else {
      seenIds.add(condition.id);
    }

    if (!VALID_CONDITION_TYPES.has(condition.type)) {
      errors.push(`Invalid condition type for ${condition.id}: ${condition.type}`);
    }

    if (!isLocalizedPair(condition.label)) {
      errors.push(`Condition ${condition.id} is missing bilingual label.`);
    }

    if (!isLocalizedPair(condition.question)) {
      errors.push(`Condition ${condition.id} is missing bilingual question.`);
    }

    if (!condition.explanations || typeof condition.explanations !== 'object') {
      errors.push(`Condition ${condition.id} is missing explanations.`);
    } else {
      for (const key of REQUIRED_EXPLANATION_KEYS) {
        if (!isLocalizedPair(condition.explanations[key])) {
          errors.push(
            `Condition ${condition.id} is missing bilingual explanation for "${key}".`
          );
        }
      }
    }

    if (condition.type === 'number_range') {
      const rule = condition.rule || {};
      if (typeof rule.min !== 'number' || typeof rule.max !== 'number' || rule.min > rule.max) {
        errors.push(`Condition ${condition.id} has an invalid number_range rule.`);
      }
    } else if (condition.type === 'enum_equals' || condition.type === 'manual_review_check') {
      if (!Array.isArray(condition.options) || condition.options.length === 0) {
        errors.push(`Condition ${condition.id} must define options.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validates a single applicant answer against a condition definition.
 * @param {object} condition
 * @param {unknown} rawAnswer
 * @returns {{ status: 'valid' | 'missing' | 'invalid', parsedValue: unknown }}
 */
export function validateConditionAnswer(condition, rawAnswer) {
  if (rawAnswer === undefined || rawAnswer === null || String(rawAnswer).trim() === '') {
    return { status: 'missing', parsedValue: null };
  }

  if (condition.type === 'number_range') {
    const trimmed = String(rawAnswer).trim();
    if (!/^-?\d+$/.test(trimmed)) {
      return { status: 'invalid', parsedValue: null };
    }
    const num = Number(trimmed);
    const validMin = condition.rule?.validMin ?? 0;
    const validMax = condition.rule?.validMax ?? 120;
    if (!Number.isInteger(num) || num < validMin || num > validMax) {
      return { status: 'invalid', parsedValue: null };
    }
    return { status: 'valid', parsedValue: num };
  }

  const allowedValues = new Set((condition.options || []).map((opt) => opt.value));
  const val = String(rawAnswer).trim();
  if (!allowedValues.has(val)) {
    return { status: 'invalid', parsedValue: null };
  }

  return { status: 'valid', parsedValue: val };
}

/**
 * Validates all answers for a scheme configuration.
 * @param {object} schemeConfig
 * @param {Record<string, unknown>} answers
 * @returns {{ valid: boolean, errorsByCondition: Record<string, 'missing' | 'invalid'> }}
 */
export function validateAllAnswers(schemeConfig, answers = {}) {
  const errorsByCondition = {};

  for (const condition of schemeConfig.conditions || []) {
    const check = validateConditionAnswer(condition, answers[condition.id]);
    if (check.status !== 'valid' && condition.required !== false) {
      errorsByCondition[condition.id] = check.status;
    }
  }

  return {
    valid: Object.keys(errorsByCondition).length === 0,
    errorsByCondition,
  };
}

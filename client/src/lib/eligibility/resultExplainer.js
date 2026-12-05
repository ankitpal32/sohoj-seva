import { ASSESSMENT_OUTCOMES } from './eligibilityEvaluator';

/**
 * Formats an applicant's answer for display in Bengali or English.
 * @param {object} conditionResult
 * @param {'en' | 'bn'} language
 * @returns {string}
 */
export function formatApplicantAnswer(conditionResult, language = 'en') {
  const lang = language === 'bn' ? 'bn' : 'en';
  const { rawAnswer, parsedValue, options, status } = conditionResult;

  if (status === 'missing') {
    return lang === 'bn' ? 'উত্তর দেওয়া হয়নি' : 'Not provided';
  }

  if (status === 'invalid') {
    return `${String(rawAnswer ?? '')} (${
      lang === 'bn' ? 'অবৈধ তথ্য' : 'Invalid'
    })`;
  }

  if (Array.isArray(options)) {
    const matched = options.find((opt) => opt.value === String(parsedValue));
    if (matched?.label?.[lang]) {
      return matched.label[lang];
    }
  }

  return String(parsedValue ?? rawAnswer ?? '');
}

/**
 * Returns localized outcome metadata (title, description, tone) for an assessment result.
 * @param {string} overallOutcome
 * @param {'en' | 'bn'} language
 * @returns {{ title: string, description: string, tone: 'success' | 'danger' | 'warning' }}
 */
export function getOutcomePresentation(overallOutcome, language = 'en') {
  const lang = language === 'bn' ? 'bn' : 'en';

  const copy = {
    [ASSESSMENT_OUTCOMES.PRELIMINARY_ELIGIBLE]: {
      tone: 'success',
      title: {
        en: 'Preliminary Conditions Appear Satisfied',
        bn: 'প্রাথমিক শর্তাবলী পূরণ হয়েছে বলে মনে হচ্ছে',
      },
      description: {
        en: 'Based on the responses entered, the preliminary criteria for Annapurna Yojana appear satisfied. Final verification and approval rest solely with the Government of West Bengal.',
        bn: 'প্রদত্ত তথ্যের ভিত্তিতে অন্নপূর্ণা যোজনার প্রাথমিক শর্তাবলী পূরণ হয়েছে বলে মনে হচ্ছে। চূড়ান্ত যাচাই ও অনুমোদন সম্পূর্ণভাবে পশ্চিমবঙ্গ সরকারের এখতিয়ারভুক্ত।',
      },
    },
    [ASSESSMENT_OUTCOMES.POTENTIALLY_INELIGIBLE]: {
      tone: 'danger',
      title: {
        en: 'Potentially Not Eligible Under Configured Conditions',
        bn: 'নির্ধারিত শর্তাবলীর অধীনে সম্ভাব্য অযোগ্য',
      },
      description: {
        en: 'One or more responses do not match the configured preliminary guidelines. Review the condition-by-condition breakdown below and confirm with official notifications if needed.',
        bn: 'এক বা একাধিক উত্তর নির্ধারিত প্রাথমিক নির্দেশিকার সাথে মেলেনি। নিচের শর্তভিত্তিক ব্যাখ্যা দেখুন এবং প্রয়োজনে সরকারি বিজ্ঞপ্তির সাথে মিলিয়ে নিন।',
      },
    },
    [ASSESSMENT_OUTCOMES.INCOMPLETE_OR_MANUAL_REVIEW]: {
      tone: 'warning',
      title: {
        en: 'Incomplete Information or Manual Verification Required',
        bn: 'অসম্পূর্ণ তথ্য অথবা ম্যানুয়াল যাচাই প্রয়োজন',
      },
      description: {
        en: 'Some conditions are missing, invalid, or marked for manual verification. Missing or uncertain information is never treated as a pass.',
        bn: 'কিছু তথ্য অনুপস্থিত, অবৈধ অথবা ম্যানুয়াল যাচাইয়ের জন্য চিহ্নিত হয়েছে। অসম্পূর্ণ বা অনিশ্চিত তথ্য কখনোই যোগ্য হিসেবে ধরা হয় না।',
      },
    },
  };

  const entry =
    copy[overallOutcome] || copy[ASSESSMENT_OUTCOMES.INCOMPLETE_OR_MANUAL_REVIEW];

  return {
    tone: entry.tone,
    title: entry.title[lang],
    description: entry.description[lang],
  };
}

import { formatApplicantAnswer, getOutcomePresentation } from '../eligibility/resultExplainer';
import { DOCUMENT_STATUSES } from './documentStatuses';

/**
 * Generates a structured, non-PII Bengali or English checklist from scheme config and session state.
 * Never hardcodes scheme-specific document rules.
 */
export function generateChecklistData({
  schemeConfig,
  sessionId,
  assessmentResult,
  completeness,
  language = 'bn',
  generatedAt = new Date().toISOString(),
}) {
  const lang = language === 'bn' ? 'bn' : 'en';
  const safeSessionId = sessionId || 'SS-LOCAL-SESSION';
  const dateLabel = generatedAt.slice(0, 10);

  const outcomePresentation = assessmentResult
    ? getOutcomePresentation(assessmentResult.overallOutcome, lang)
    : {
        tone: 'warning',
        title:
          lang === 'bn'
            ? 'প্রাথমিক যোগ্যতা যাচাই সম্পূর্ণ হয়নি'
            : 'Preliminary eligibility check not completed',
        description:
          lang === 'bn'
            ? 'সহায়তা ড্যাশবোর্ডে গিয়ে প্রাথমিক প্রশ্নাবলী সম্পূর্ণ করুন।'
            : 'Complete the preliminary questions to see the eligibility summary.',
      };

  const unresolvedQuestions = (assessmentResult?.conditionResults || [])
    .filter((c) =>
      ['missing', 'invalid', 'manual_review'].includes(c.status)
    )
    .map((c) => ({
      id: c.conditionId,
      label: c.conditionName[lang],
      answer: formatApplicantAnswer(c, lang),
      status: c.status,
      explanation: c.explanation[lang],
    }));

  const requiredDocuments = (completeness?.items || []).map((item) => ({
    id: item.id,
    label: item.label[lang],
    required: item.required,
    status: item.status,
    needsAttention: item.needsAttention,
  }));

  const missingDocuments = requiredDocuments.filter(
    (d) =>
      d.status === DOCUMENT_STATUSES.MISSING ||
      d.status === DOCUMENT_STATUSES.NOT_UPLOADED
  );

  const manualReviewDocuments = requiredDocuments.filter(
    (d) =>
      d.status === DOCUMENT_STATUSES.NEEDS_REVIEW ||
      d.status === DOCUMENT_STATUSES.UNABLE_TO_PROCESS
  );

  let status = 'ready_for_review';
  if (missingDocuments.length > 0 || unresolvedQuestions.some((q) => q.status === 'missing' || q.status === 'invalid')) {
    status = 'incomplete_information';
  } else if (
    manualReviewDocuments.length > 0 ||
    unresolvedQuestions.some((q) => q.status === 'manual_review')
  ) {
    status = 'requires_manual_review';
  }

  const nextStepsOperator =
    lang === 'bn'
      ? [
          missingDocuments.length > 0
            ? 'অনুপস্থিত নথিগুলো নাগরিকের কাছ থেকে সংগ্রহ করুন বা তা আনার জন্য জানান।'
            : 'সব প্রয়োজনীয় নথির প্রাথমিক তালিকা সম্পূর্ণ হয়েছে।',
          manualReviewDocuments.length > 0
            ? 'পর্যালোচনা বাকি থাকা নথিগুলোর লেখা মিলিয়ে দেখে সংরক্ষণ করুন।'
            : 'নথির বানান ও তথ্যের মিল যাচাই সম্পন্ন হয়েছে।',
          'সরকারি পোর্টালে (socialregistry.wb.gov.in) চূড়ান্ত আবেদনের আগে নাগরিককে সব মূল নথি সাথে রাখতে বলুন।',
        ]
      : [
          missingDocuments.length > 0
            ? 'Collect or note the missing required documents with the citizen.'
            : 'All required document entries are accounted for.',
          manualReviewDocuments.length > 0
            ? 'Inspect and confirm documents still marked for manual review.'
            : 'Uploaded documents have been operator-reviewed.',
          'Advise the citizen to carry original documents when applying on the official portal (socialregistry.wb.gov.in).',
        ];

  const nextStepsCitizen =
    lang === 'bn'
      ? [
          'মূল আধার কার্ড, ভোটার কার্ড (EPIC), এবং ব্যাংক পাসবই সাথে রাখুন।',
          'ব্যাংক অ্যাকাউন্টটি আধারের সাথে সংযুক্ত (DBT-সক্রিয়) আছে কি না ব্যাংকে নিশ্চিত করুন।',
          'এটি কেবল প্রস্তুতির তালিকা; চূড়ান্ত আবেদন সরকারি পোর্টাল বা অনুমোদিত শিবির/অফিসে জমা দিতে হবে।',
        ]
      : [
          'Carry original Aadhaar Card, Voter ID (EPIC), and active bank passbook.',
          'Confirm with your bank that the savings account is Aadhaar-seeded for DBT.',
          'This is a preparation checklist only; formal submission must be done on the official portal or authorized office.',
        ];

  return {
    docType: 'checklist',
    language: lang,
    status,
    branding: {
      name: lang === 'bn' ? 'সহজ সেবা (Sohoj Seva)' : 'Sohoj Seva (সহজ সেবা)',
      disclaimer:
        lang === 'bn'
          ? 'স্বতন্ত্র প্রোটোটাইপ। এটি কোনো সরকারি পোর্টাল বা সরকারি আবেদন নয়।'
          : 'Independent prototype. Not an official government portal or submission.',
    },
    schemeName: schemeConfig?.name?.[lang] || '',
    schemeVersion: schemeConfig?.version || '',
    sessionId: safeSessionId,
    generatedDate: dateLabel,
    eligibilitySummary: {
      outcome: assessmentResult?.overallOutcome || 'incomplete_or_manual_review',
      title: outcomePresentation.title,
      description: outcomePresentation.description,
    },
    requiredDocuments,
    missingDocuments,
    manualReviewDocuments,
    unresolvedQuestions,
    nextStepsOperator,
    nextStepsCitizen,
  };
}

import { DOCUMENT_STATUSES } from './documentStatuses';

function resolveAnswerLabel(schemeConfig, sourceKey, rawValue, lang) {
  if (rawValue === undefined || rawValue === null || String(rawValue).trim() === '') {
    return null;
  }

  const condition = (schemeConfig?.conditions || []).find(
    (c) => c.id === sourceKey
  );
  if (condition && Array.isArray(condition.options)) {
    const matched = condition.options.find(
      (opt) => opt.value === String(rawValue)
    );
    if (matched?.label?.[lang]) {
      return matched.label[lang];
    }
  }

  return String(rawValue);
}

function resolveDocumentName(documentRecords = {}, schemeConfig) {
  const nameDocs = (schemeConfig?.requiredDocuments || []).filter(
    (d) => d.extractsName !== false
  );

  for (const doc of nameDocs) {
    const rec = documentRecords[doc.id];
    const name = (rec?.extractedName || '').trim();
    if (name) {
      return {
        value: name,
        provenance:
          rec.status === DOCUMENT_STATUSES.REVIEWED
            ? 'operator_reviewed_ocr'
            : 'ocr_extracted',
      };
    }
  }

  return { value: null, provenance: 'missing' };
}

/**
 * Generates an editable, non-official application preparation draft from scheme config and session state.
 * Never invents applicant information; clearly marks missing/unconfirmed fields and value provenance.
 */
export function generateApplicationDraft({
  schemeConfig,
  sessionId,
  assessmentResult,
  documentRecords = {},
  completeness,
  answers = {},
  operatorEdits = {},
  operatorReviewed = false,
  language = 'bn',
  generatedAt = new Date().toISOString(),
}) {
  const lang = language === 'bn' ? 'bn' : 'en';
  const safeSessionId = sessionId || 'SS-LOCAL-SESSION';
  const dateLabel = generatedAt.slice(0, 10);

  const configuredFields = Array.isArray(schemeConfig?.draftFields)
    ? schemeConfig.draftFields
    : [];

  const fields = configuredFields.map((fieldDef) => {
    const editedRaw = operatorEdits[fieldDef.id];
    const hasOperatorEdit =
      editedRaw !== undefined &&
      editedRaw !== null &&
      String(editedRaw).trim() !== '';

    let value = null;
    let provenance = 'missing';

    if (hasOperatorEdit) {
      value = String(editedRaw).trim();
      provenance = 'operator_edited';
    } else if (fieldDef.sourceType === 'document_name') {
      const docName = resolveDocumentName(documentRecords, schemeConfig);
      value = docName.value;
      provenance = docName.provenance;
    } else if (fieldDef.sourceType === 'answer') {
      const resolved = resolveAnswerLabel(
        schemeConfig,
        fieldDef.sourceKey,
        answers[fieldDef.sourceKey],
        lang
      );
      if (resolved !== null) {
        value = resolved;
        provenance = 'operator_input';
      }
    }

    const isMissing = value === null || String(value).trim() === '';
    const isUnconfirmed =
      provenance === 'ocr_extracted' ||
      (fieldDef.sourceType === 'answer' &&
        answers[fieldDef.sourceKey] === 'unsure');

    return {
      id: fieldDef.id,
      label: fieldDef.label[lang],
      editable: Boolean(fieldDef.editable),
      required: Boolean(fieldDef.required),
      value: value ?? '',
      provenance,
      isMissing,
      isUnconfirmed,
    };
  });

  const missingRequiredCount = fields.filter(
    (f) => f.required && f.isMissing
  ).length;
  const hasManualReview =
    (completeness?.summary?.needsReview || 0) > 0 ||
    (completeness?.summary?.unableToProcess || 0) > 0 ||
    (assessmentResult?.summary?.manualReview || 0) > 0 ||
    fields.some((f) => f.isUnconfirmed);

  let status = 'ready_for_review';
  if (missingRequiredCount > 0 || (completeness?.summary?.missing || 0) > 0) {
    status = 'incomplete_information';
  } else if (hasManualReview) {
    status = 'requires_manual_review';
  } else if (operatorReviewed) {
    status = 'draft_generated';
  }

  return {
    docType: 'application_draft',
    language: lang,
    status,
    operatorReviewed: Boolean(operatorReviewed),
    branding: {
      name: lang === 'bn' ? 'সহজ সেবা (Sohoj Seva)' : 'Sohoj Seva (সহজ সেবা)',
      draftBanner:
        lang === 'bn'
          ? 'প্রস্তুতি খসড়া — এটি কোনো সরকারি আবেদনপত্র নয়'
          : 'PREPARATION DRAFT — NOT AN OFFICIAL GOVERNMENT APPLICATION',
      disclaimer:
        lang === 'bn'
          ? 'এই খসড়াটি কেবল অপারেটর ও নাগরিকের প্রস্তুতির জন্য। চূড়ান্ত আবেদন সরকারি পোর্টালে জমা দিতে হবে।'
          : 'This preparation draft is for operator/citizen assistance only. Formal submission must occur on the official government portal.',
    },
    schemeName: schemeConfig?.name?.[lang] || '',
    schemeVersion: schemeConfig?.version || '',
    sessionId: safeSessionId,
    generatedDate: dateLabel,
    fields,
    missingRequiredCount,
  };
}

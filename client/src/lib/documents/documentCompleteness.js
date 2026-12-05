import { DOCUMENT_STATUSES } from './documentStatuses';

/**
 * Evaluates document completeness against the active scheme configuration.
 * Reads `schemeConfig.requiredDocuments` dynamically without hardcoding scheme rules.
 *
 * @param {object} schemeConfig
 * @param {Record<string, { status?: string, hasFile?: boolean }>} [documentRecords]
 * @returns {{
 *   isComplete: boolean,
 *   summary: {
 *     totalRequired: number,
 *     reviewed: number,
 *     needsReview: number,
 *     missing: number,
 *     unableToProcess: number,
 *     processing: number,
 *     notUploaded: number
 *   },
 *   items: Array<object>,
 *   attentionItems: Array<object>
 * }}
 */
export function validateDocumentCompleteness(schemeConfig, documentRecords = {}) {
  const configuredDocs = Array.isArray(schemeConfig?.requiredDocuments)
    ? schemeConfig.requiredDocuments
    : [];

  const summary = {
    totalRequired: 0,
    reviewed: 0,
    needsReview: 0,
    missing: 0,
    unableToProcess: 0,
    processing: 0,
    notUploaded: 0,
  };

  const items = configuredDocs.map((doc) => {
    const isRequired = doc.required !== false;
    if (isRequired) {
      summary.totalRequired += 1;
    }

    const record = documentRecords[doc.id];
    let effectiveStatus = record?.status || DOCUMENT_STATUSES.NOT_UPLOADED;

    if (!record || (!record.hasFile && effectiveStatus === DOCUMENT_STATUSES.NOT_UPLOADED)) {
      effectiveStatus = isRequired
        ? DOCUMENT_STATUSES.MISSING
        : DOCUMENT_STATUSES.NOT_UPLOADED;
    }

    if (effectiveStatus === DOCUMENT_STATUSES.REVIEWED) {
      summary.reviewed += 1;
    } else if (effectiveStatus === DOCUMENT_STATUSES.NEEDS_REVIEW) {
      summary.needsReview += 1;
    } else if (effectiveStatus === DOCUMENT_STATUSES.MISSING) {
      summary.missing += 1;
    } else if (effectiveStatus === DOCUMENT_STATUSES.UNABLE_TO_PROCESS) {
      summary.unableToProcess += 1;
    } else if (effectiveStatus === DOCUMENT_STATUSES.PROCESSING) {
      summary.processing += 1;
    } else {
      summary.notUploaded += 1;
    }

    return {
      id: doc.id,
      label: doc.label,
      required: isRequired,
      supportsOcr: doc.supportsOcr !== false,
      extractsName: doc.extractsName !== false,
      status: effectiveStatus,
      needsAttention:
        isRequired && effectiveStatus !== DOCUMENT_STATUSES.REVIEWED,
    };
  });

  const attentionItems = items.filter((item) => item.needsAttention);
  const isComplete =
    summary.totalRequired > 0 && attentionItems.length === 0;

  return {
    isComplete,
    summary,
    items,
    attentionItems,
  };
}

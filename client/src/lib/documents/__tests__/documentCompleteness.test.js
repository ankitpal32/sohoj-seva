import { describe, expect, it } from 'vitest';
import { getSchemeConfig } from '../../eligibility/schemeLoader';
import { DOCUMENT_STATUSES } from '../documentStatuses';
import { validateDocumentCompleteness } from '../documentCompleteness';

describe('Document Completeness Validation', () => {
  const schemeConfig = getSchemeConfig('annapurna-yojana', '1.0.0');

  it('reads required documents from scheme config and flags missing ones', () => {
    const result = validateDocumentCompleteness(schemeConfig, {});
    expect(result.isComplete).toBe(false);
    expect(result.summary.totalRequired).toBe(4);
    expect(result.summary.missing).toBe(4);
    expect(result.attentionItems).toHaveLength(4);
  });

  it('does not treat uploaded/OCR-extracted (needs_review) documents as complete', () => {
    const result = validateDocumentCompleteness(schemeConfig, {
      aadhaar: { hasFile: true, status: DOCUMENT_STATUSES.NEEDS_REVIEW },
      epic: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      bank_passbook: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      mobile_photo: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
    });

    expect(result.isComplete).toBe(false);
    expect(result.summary.reviewed).toBe(3);
    expect(result.summary.needsReview).toBe(1);
    expect(result.attentionItems.map((d) => d.id)).toEqual(['aadhaar']);
  });

  it('flags unsuccessful OCR (unable_to_process) as needing attention', () => {
    const result = validateDocumentCompleteness(schemeConfig, {
      aadhaar: { hasFile: true, status: DOCUMENT_STATUSES.UNABLE_TO_PROCESS },
      epic: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      bank_passbook: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      mobile_photo: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
    });

    expect(result.isComplete).toBe(false);
    expect(result.summary.unableToProcess).toBe(1);
  });

  it('marks completeness true only when all required documents are operator-reviewed', () => {
    const result = validateDocumentCompleteness(schemeConfig, {
      aadhaar: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      epic: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      bank_passbook: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
      mobile_photo: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
    });

    expect(result.isComplete).toBe(true);
    expect(result.summary.reviewed).toBe(4);
    expect(result.attentionItems).toHaveLength(0);
  });

  it('works generically with any scheme configuration without hardcoding', () => {
    const customScheme = {
      schemeId: 'custom-test',
      requiredDocuments: [
        { id: 'doc_1', required: true, label: { en: 'Doc 1', bn: 'নথি ১' } },
        { id: 'doc_2', required: false, label: { en: 'Doc 2', bn: 'নথি ২' } },
      ],
    };

    const result = validateDocumentCompleteness(customScheme, {
      doc_1: { hasFile: true, status: DOCUMENT_STATUSES.REVIEWED },
    });

    expect(result.isComplete).toBe(true);
    expect(result.summary.totalRequired).toBe(1);
    expect(result.summary.notUploaded).toBe(1);
  });
});

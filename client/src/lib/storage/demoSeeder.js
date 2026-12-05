import { getSchemeConfig } from '../eligibility/schemeLoader';
import { evaluateEligibility } from '../eligibility/eligibilityEvaluator';
import { DOCUMENT_STATUSES } from '../documents/documentStatuses';
import { db } from './db';
import {
  SESSION_STATUSES,
  deleteSession,
  saveDocumentReview,
  saveSessionPatch,
} from './sessionRepository';

export const DEMO_SESSION_PREFIX = 'SS-DEMO-';

export function isSyntheticDemoSessionId(sessionId) {
  return typeof sessionId === 'string' && sessionId.startsWith(DEMO_SESSION_PREFIX);
}

/**
 * Seeds 5 clearly labelled synthetic demonstration sessions (zero real citizen PII).
 * Covers eligible, potentially ineligible, incomplete, manual-review, and checklist-ready scenarios.
 */
export async function seedSyntheticDemoSessions(database = db) {
  const schemeConfig = getSchemeConfig('annapurna-yojana', '1.0.0');

  const specs = [
    {
      id: 'SS-DEMO-001',
      createdAt: '2026-12-01T09:30:00Z',
      updatedAt: '2026-12-01T10:15:00Z',
      status: SESSION_STATUSES.CHECKLIST_READY,
      step: 'preparation',
      language: 'bn',
      docLanguage: 'bn',
      answers: {
        residency_wb: 'yes',
        applicant_gender: 'female',
        applicant_age: '34',
        govt_employment_or_pension: 'no',
        income_tax_payer: 'no',
        dbt_bank_readiness: 'yes',
      },
      operatorEdits: {
        applicant_name: 'সিন্থেটিক ডেমো — অঞ্জলি মণ্ডল',
        district_block_gp: 'দক্ষিণ ২৪ পরগনা / বারুইপুর (নমুনা)',
        operator_notes: 'Synthetic demo record for SFIC 2026 demonstration.',
      },
      operatorReviewed: true,
      docs: {
        aadhaar: {
          hasFile: true,
          status: DOCUMENT_STATUSES.REVIEWED,
          extractedText: 'Synthetic Demo Text — অঞ্জলি মণ্ডল',
          extractedName: 'অঞ্জলি মণ্ডল',
        },
        epic: {
          hasFile: true,
          status: DOCUMENT_STATUSES.REVIEWED,
          extractedText: 'Synthetic Demo EPIC — অঞ্জলি মণ্ডল',
          extractedName: 'অঞ্জলি মণ্ডল',
        },
        bank_passbook: {
          hasFile: true,
          status: DOCUMENT_STATUSES.REVIEWED,
          extractedText: 'Synthetic Demo Passbook — অঞ্জলি মণ্ডল',
          extractedName: 'অঞ্জলি মণ্ডল',
        },
        mobile_photo: {
          hasFile: true,
          status: DOCUMENT_STATUSES.REVIEWED,
        },
      },
    },
    {
      id: 'SS-DEMO-002',
      createdAt: '2026-12-02T11:00:00Z',
      updatedAt: '2026-12-02T11:20:00Z',
      status: SESSION_STATUSES.ASSESSMENT_COMPLETE,
      step: 'result',
      language: 'en',
      docLanguage: 'en',
      answers: {
        residency_wb: 'yes',
        applicant_gender: 'female',
        applicant_age: '63',
        govt_employment_or_pension: 'no',
        income_tax_payer: 'no',
        dbt_bank_readiness: 'yes',
      },
      operatorEdits: {
        district_block_gp: 'Hooghly / Chinsurah (Synthetic Demo)',
      },
      operatorReviewed: false,
      docs: {},
    },
    {
      id: 'SS-DEMO-003',
      createdAt: '2026-12-03T10:00:00Z',
      updatedAt: '2026-12-03T10:30:00Z',
      status: SESSION_STATUSES.DOCUMENTS_PENDING,
      step: 'documents',
      language: 'bn',
      docLanguage: 'bn',
      answers: {
        residency_wb: 'yes',
        applicant_gender: 'female',
        applicant_age: '41',
        govt_employment_or_pension: 'unsure',
        income_tax_payer: 'no',
        dbt_bank_readiness: 'unsure',
      },
      operatorEdits: {
        applicant_name: 'Synthetic Demo — Reema Mandal',
      },
      operatorReviewed: false,
      docs: {
        aadhaar: {
          hasFile: true,
          status: DOCUMENT_STATUSES.NEEDS_REVIEW,
          extractedText: 'Synthetic Demo — Reema Mandal',
          extractedName: 'Reema Mandal',
        },
        epic: {
          hasFile: true,
          status: DOCUMENT_STATUSES.REVIEWED,
          extractedText: 'Synthetic Demo — Rima Mondal',
          extractedName: 'Rima Mondal',
        },
        bank_passbook: {
          hasFile: true,
          status: DOCUMENT_STATUSES.UNABLE_TO_PROCESS,
          errorCode: 'empty_ocr_result',
        },
      },
    },
    {
      id: 'SS-DEMO-004',
      createdAt: '2026-12-04T14:00:00Z',
      updatedAt: '2026-12-04T14:10:00Z',
      status: SESSION_STATUSES.IN_PROGRESS,
      step: 'questions',
      language: 'en',
      docLanguage: 'en',
      answers: {
        residency_wb: 'yes',
        applicant_gender: 'female',
      },
      operatorEdits: {},
      operatorReviewed: false,
      docs: {},
    },
    {
      id: 'SS-DEMO-005',
      createdAt: '2026-12-05T09:00:00Z',
      updatedAt: '2026-12-05T09:45:00Z',
      status: SESSION_STATUSES.CHECKLIST_READY,
      step: 'preparation',
      language: 'en',
      docLanguage: 'en',
      answers: {
        residency_wb: 'yes',
        applicant_gender: 'female',
        applicant_age: '29',
        govt_employment_or_pension: 'no',
        income_tax_payer: 'no',
        dbt_bank_readiness: 'yes',
      },
      operatorEdits: {
        applicant_name: 'Synthetic Demo — Ananya Chatterjee',
        district_block_gp: 'Nadia / Krishnanagar (Synthetic Demo)',
      },
      operatorReviewed: true,
      docs: {
        aadhaar: {
          hasFile: true,
          status: DOCUMENT_STATUSES.REVIEWED,
          extractedName: 'Ananya Chatterjee',
        },
        epic: {
          hasFile: true,
          status: DOCUMENT_STATUSES.REVIEWED,
          extractedName: 'Ananya Chatterjee',
        },
        bank_passbook: {
          hasFile: true,
          status: DOCUMENT_STATUSES.REVIEWED,
          extractedName: 'Ananya Chatterjee',
        },
        mobile_photo: {
          hasFile: true,
          status: DOCUMENT_STATUSES.REVIEWED,
        },
      },
    },
  ];

  for (const spec of specs) {
    const assessmentResult =
      Object.keys(spec.answers).length === 6
        ? evaluateEligibility(schemeConfig, spec.answers)
        : null;

    await saveSessionPatch(
      spec.id,
      {
        schemeId: schemeConfig.schemeId,
        schemeVersion: schemeConfig.version,
        status: spec.status,
        step: spec.step,
        language: spec.language,
        docLanguage: spec.docLanguage,
        answers: spec.answers,
        assessmentResult,
        operatorEdits: spec.operatorEdits,
        operatorReviewed: spec.operatorReviewed,
        createdAt: spec.createdAt,
        updatedAt: spec.updatedAt,
      },
      database
    );

    for (const [docId, docData] of Object.entries(spec.docs)) {
      await saveDocumentReview(spec.id, docId, docData, database);
    }
  }

  return specs.map((s) => s.id);
}

/**
 * Removes only synthetic demonstration sessions (`SS-DEMO-*`), preserving operator sessions.
 */
export async function clearSyntheticDemoSessions(database = db) {
  const all = await database.sessions.toArray();
  const demoIds = all
    .map((s) => s.id)
    .filter((id) => isSyntheticDemoSessionId(id));

  for (const id of demoIds) {
    await deleteSession(id, database);
  }
  return demoIds.length;
}

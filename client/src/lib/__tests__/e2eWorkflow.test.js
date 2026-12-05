import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, describe, expect, it } from 'vitest';
import { getSchemeConfig } from '../eligibility/schemeLoader';
import {
  ASSESSMENT_OUTCOMES,
  evaluateEligibility,
} from '../eligibility/eligibilityEvaluator';
import { DOCUMENT_STATUSES } from '../documents/documentStatuses';
import { validateDocumentCompleteness } from '../documents/documentCompleteness';
import {
  NAME_COMPARISON_OUTCOMES,
  compareDocumentNames,
} from '../documents/nameComparator';
import { generateChecklistData } from '../documents/checklistGenerator';
import { generateApplicationDraft } from '../documents/draftGenerator';
import { buildDocumentPdf } from '../documents/pdfGenerator';
import { computeOperationalInsights } from '../analytics/insightsAggregator';
import { createSohojSevaDb } from '../storage/db';
import {
  SESSION_STATUSES,
  createSession,
  deleteSession,
  getSession,
  getSessionDocuments,
  listAnalyticsRecords,
  saveDocumentReview,
  saveSessionPatch,
} from '../storage/sessionRepository';

describe('End-to-End Citizen Assistance Workflow (Stage 10)', () => {
  const testDbs = [];

  afterEach(async () => {
    while (testDbs.length > 0) {
      const { name, instance } = testDbs.pop();
      instance.close();
      await Dexie.delete(name);
    }
  });

  it('completes the full synthetic journey: intake -> eligibility -> docs -> checklist -> draft -> PDF -> recovery -> insights -> delete', async () => {
    const dbName = `sohoj_seva_e2e_${Math.random().toString(36).slice(2, 8)}`;
    const testDb = createSohojSevaDb(dbName);
    testDbs.push({ name: dbName, instance: testDb });

    // 1. Load scheme config & create session
    const schemeConfig = getSchemeConfig('annapurna-yojana', '1.0.0');
    const session = await createSession(
      { id: 'SS-E2E-001', language: 'bn' },
      testDb
    );

    // 2. Complete eligibility assessment
    const answers = {
      residency_wb: 'yes',
      applicant_gender: 'female',
      applicant_age: '35',
      govt_employment_or_pension: 'no',
      income_tax_payer: 'no',
      dbt_bank_readiness: 'yes',
    };
    const assessmentResult = evaluateEligibility(schemeConfig, answers);
    expect(assessmentResult.overallOutcome).toBe(
      ASSESSMENT_OUTCOMES.PRELIMINARY_ELIGIBLE
    );

    await saveSessionPatch(
      session.id,
      {
        status: SESSION_STATUSES.ASSESSMENT_COMPLETE,
        step: 'result',
        answers,
        assessmentResult,
      },
      testDb
    );

    // 3. Document upload, OCR review & name comparison
    const docsPayload = {
      aadhaar: {
        hasFile: true,
        status: DOCUMENT_STATUSES.REVIEWED,
        extractedText: 'Synthetic Demo — অঞ্জলি মণ্ডল',
        extractedName: 'অঞ্জলি মণ্ডল',
      },
      epic: {
        hasFile: true,
        status: DOCUMENT_STATUSES.REVIEWED,
        extractedText: 'Synthetic Demo — অঞ্জলি   মণ্ডল',
        extractedName: 'অঞ্জলি   মণ্ডল',
      },
      bank_passbook: {
        hasFile: true,
        status: DOCUMENT_STATUSES.REVIEWED,
        extractedText: 'Synthetic Demo Passbook',
        extractedName: 'অঞ্জলি মণ্ডল',
      },
      mobile_photo: {
        hasFile: true,
        status: DOCUMENT_STATUSES.REVIEWED,
      },
    };

    for (const [docId, docData] of Object.entries(docsPayload)) {
      await saveDocumentReview(session.id, docId, docData, testDb);
    }

    const restoredDocs = await getSessionDocuments(session.id, testDb);
    const completeness = validateDocumentCompleteness(schemeConfig, restoredDocs);
    expect(completeness.isComplete).toBe(true);

    const nameComparisons = compareDocumentNames(restoredDocs, schemeConfig);
    expect(nameComparisons.length).toBe(3);
    expect(
      nameComparisons.every(
        (c) => c.outcome === NAME_COMPARISON_OUTCOMES.STRONG_SIMILARITY
      )
    ).toBe(true);

    // 4. Generate Bengali & English checklists
    const checklistBn = generateChecklistData({
      schemeConfig,
      sessionId: session.id,
      assessmentResult,
      completeness,
      language: 'bn',
    });
    const checklistEn = generateChecklistData({
      schemeConfig,
      sessionId: session.id,
      assessmentResult,
      completeness,
      language: 'en',
    });
    expect(checklistBn.status).toBe('ready_for_review');
    expect(checklistEn.status).toBe('ready_for_review');

    // 5. Generate & edit Application Preparation Draft
    const operatorEdits = {
      district_block_gp: 'দক্ষিণ ২৪ পরগনা / বারুইপুর (সিন্থেটিক)',
    };
    const draft = generateApplicationDraft({
      schemeConfig,
      sessionId: session.id,
      assessmentResult,
      documentRecords: restoredDocs,
      completeness,
      answers,
      operatorEdits,
      operatorReviewed: true,
      language: 'bn',
    });
    expect(draft.status).toBe('draft_generated');
    expect(draft.branding.draftBanner).toContain('সরকারি আবেদনপত্র নয়');

    await saveSessionPatch(
      session.id,
      {
        status: SESSION_STATUSES.CHECKLIST_READY,
        step: 'preparation',
        operatorEdits,
        operatorReviewed: true,
      },
      testDb
    );

    // 6. Generate A4 PDFs
    const pdfChecklistBn = buildDocumentPdf(checklistBn, 'bn');
    const pdfChecklistEn = buildDocumentPdf(checklistEn, 'en');
    const pdfDraft = buildDocumentPdf(draft, 'bn');

    for (const pdf of [pdfChecklistBn, pdfChecklistEn, pdfDraft]) {
      const header = new TextDecoder().decode(
        new Uint8Array(pdf.arrayBuffer).slice(0, 5)
      );
      expect(header).toBe('%PDF-');
    }

    // 7. Simulate refresh recovery & Insights aggregation
    const recoveredSession = await getSession(session.id, testDb);
    expect(recoveredSession.status).toBe(SESSION_STATUSES.CHECKLIST_READY);
    expect(recoveredSession.operatorReviewed).toBe(true);

    const analytics = await listAnalyticsRecords(testDb);
    const insights = computeOperationalInsights(analytics, { schemeConfig });
    expect(insights.overview.totalSessions).toBe(1);
    expect(insights.overview.completeChecklistSessions).toBe(1);
    expect(insights.cohortSuppressed).toBe(true); // < 5 records suppressed

    // 8. Cascading deletion cleanup
    await deleteSession(session.id, testDb);
    expect(await getSession(session.id, testDb)).toBeNull();
    expect(await getSessionDocuments(session.id, testDb)).toEqual({});
  });
});

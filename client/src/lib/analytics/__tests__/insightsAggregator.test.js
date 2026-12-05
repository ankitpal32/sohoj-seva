import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, describe, expect, it } from 'vitest';
import { getSchemeConfig } from '../../eligibility/schemeLoader';
import { DOCUMENT_STATUSES } from '../../documents/documentStatuses';
import { buildDocumentPdf } from '../../documents/pdfGenerator';
import { createSohojSevaDb } from '../../storage/db';
import {
  createSession,
  deleteSession,
  listAnalyticsRecords,
  saveDocumentReview,
  saveSessionPatch,
} from '../../storage/sessionRepository';
import { computeOperationalInsights } from '../insightsAggregator';
import {
  buildInsightsCsv,
  buildInsightsPdfModel,
} from '../insightsExporter';

const schemeConfig = getSchemeConfig('annapurna-yojana', '1.0.0');

function makeSyntheticCohort() {
  const sessions = [
    {
      id: 'SS-SYN-1',
      schemeId: 'annapurna-yojana',
      hasAssessmentResult: true,
      overallOutcome: 'preliminary_eligible',
      createdAt: '2026-12-01T09:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
    },
    {
      id: 'SS-SYN-2',
      schemeId: 'annapurna-yojana',
      hasAssessmentResult: true,
      overallOutcome: 'potentially_ineligible',
      createdAt: '2026-12-02T09:00:00Z',
      updatedAt: '2026-12-02T10:00:00Z',
    },
    {
      id: 'SS-SYN-3',
      schemeId: 'annapurna-yojana',
      hasAssessmentResult: true,
      overallOutcome: 'incomplete_or_manual_review',
      createdAt: '2026-12-03T09:00:00Z',
      updatedAt: '2026-12-03T10:00:00Z',
    },
    {
      id: 'SS-SYN-4',
      schemeId: 'annapurna-yojana',
      hasAssessmentResult: false,
      overallOutcome: 'not_evaluated',
      createdAt: '2026-12-04T09:00:00Z',
      updatedAt: '2026-12-04T10:00:00Z',
    },
    {
      id: 'SS-SYN-5',
      schemeId: 'annapurna-yojana',
      hasAssessmentResult: true,
      overallOutcome: 'preliminary_eligible',
      createdAt: '2026-12-05T09:00:00Z',
      updatedAt: '2026-12-05T10:00:00Z',
    },
  ];

  const documents = [
    // SS-SYN-1: all 4 reviewed (complete)
    { sessionId: 'SS-SYN-1', docId: 'aadhaar', status: DOCUMENT_STATUSES.REVIEWED },
    { sessionId: 'SS-SYN-1', docId: 'epic', status: DOCUMENT_STATUSES.REVIEWED },
    { sessionId: 'SS-SYN-1', docId: 'bank_passbook', status: DOCUMENT_STATUSES.REVIEWED },
    { sessionId: 'SS-SYN-1', docId: 'mobile_photo', status: DOCUMENT_STATUSES.REVIEWED },
    // SS-SYN-2: 1 OCR failure + 3 missing
    { sessionId: 'SS-SYN-2', docId: 'aadhaar', status: DOCUMENT_STATUSES.UNABLE_TO_PROCESS },
    // SS-SYN-3: 1 needs_review + 3 missing
    { sessionId: 'SS-SYN-3', docId: 'epic', status: DOCUMENT_STATUSES.NEEDS_REVIEW },
  ];

  return { sessions, documents };
}

describe('Panchayat Insights Aggregator & Privacy (Stage 6)', () => {
  const testDbs = [];

  afterEach(async () => {
    while (testDbs.length > 0) {
      const { name, instance } = testDbs.pop();
      instance.close();
      await Dexie.delete(name);
    }
  });

  it('handles empty datasets cleanly without division-by-zero', () => {
    const res = computeOperationalInsights(
      { sessions: [], documents: [] },
      { schemeConfig }
    );
    expect(res.overview.totalSessions).toBe(0);
    expect(res.cohortSuppressed).toBe(false);
    expect(res.trends.insufficientData).toBe(true);
  });

  it('suppresses granular breakdowns when cohort is below minimum threshold (5)', () => {
    const { sessions, documents } = makeSyntheticCohort();
    const res = computeOperationalInsights(
      { sessions: sessions.slice(0, 4), documents },
      { schemeConfig, minCohortThreshold: 5 }
    );

    expect(res.overview.totalSessions).toBe(4);
    expect(res.cohortSuppressed).toBe(true);
    expect(res.documentIssues.suppressed).toBe(true);
    expect(res.eligibilityOverview.suppressed).toBe(true);
    expect(res.trends.insufficientData).toBe(true);
  });

  it('computes overview, document issues, outcomes, and trends for >= 5 sessions', () => {
    const cohort = makeSyntheticCohort();
    const res = computeOperationalInsights(cohort, {
      schemeConfig,
      minCohortThreshold: 5,
    });

    expect(res.cohortSuppressed).toBe(false);
    expect(res.overview.totalSessions).toBe(5);
    expect(res.overview.completedAssessments).toBe(4);
    expect(res.overview.awaitingReviewAssessments).toBe(2);
    expect(res.overview.completeChecklistSessions).toBe(1);
    expect(res.overview.missingDocumentSessions).toBe(4);
    expect(res.overview.manualReviewSessions).toBe(2);

    expect(res.documentIssues.ocrFailureCount).toBe(1);
    expect(res.documentIssues.awaitingReviewCount).toBe(1);
    expect(res.eligibilityOverview.outcomes.preliminary_eligible).toBe(2);
    expect(res.trends.insufficientData).toBe(false);
    expect(res.trends.series).toHaveLength(5);
  });

  it('deduplicates session IDs, ignores orphan docs, and handles missing dates', () => {
    const cohort = makeSyntheticCohort();
    cohort.sessions.push({ ...cohort.sessions[0] }); // duplicate
    cohort.sessions.push({
      id: 'SS-NODATE',
      schemeId: 'annapurna-yojana',
      hasAssessmentResult: false,
      createdAt: 'invalid-date',
    });
    cohort.documents.push({
      sessionId: 'SS-DELETED',
      docId: 'aadhaar',
      status: DOCUMENT_STATUSES.UNABLE_TO_PROCESS,
    });

    const res = computeOperationalInsights(cohort, { schemeConfig });
    expect(res.overview.totalSessions).toBe(6);
    expect(res.missingDateCount).toBe(1);
    expect(res.documentIssues.ocrFailureCount).toBe(1); // orphan ignored
  });

  it('applies date, scheme, and combined filters consistently', () => {
    const cohort = makeSyntheticCohort();
    const filtered7d = computeOperationalInsights(cohort, {
      schemeConfig,
      filters: { dateRange: '7d', schemeId: 'annapurna-yojana' },
      referenceDate: new Date('2026-12-06T00:00:00Z'),
    });
    expect(filtered7d.overview.totalSessions).toBe(5);

    const wrongScheme = computeOperationalInsights(cohort, {
      schemeConfig,
      filters: { schemeId: 'other-scheme' },
    });
    expect(wrongScheme.overview.totalSessions).toBe(0);
  });

  it('strips all PII/OCR text at the IndexedDB analytics boundary and respects deletions', async () => {
    const name = `sohoj_seva_insights_${Math.random().toString(36).slice(2, 8)}`;
    const testDb = createSohojSevaDb(name);
    testDbs.push({ name, instance: testDb });

    await createSession({ id: 'SS-PRIV-1' }, testDb);
    await saveSessionPatch(
      'SS-PRIV-1',
      { operatorEdits: { district_block_gp: 'Secret Block' } },
      testDb
    );
    await saveDocumentReview(
      'SS-PRIV-1',
      'aadhaar',
      {
        hasFile: true,
        status: 'reviewed',
        fileName: 'citizen_id.png',
        extractedText: 'CONFIDENTIAL CITIZEN TEXT',
        extractedName: 'Rima Mondal',
      },
      testDb
    );

    await createSession({ id: 'SS-PRIV-2' }, testDb);
    await deleteSession('SS-PRIV-2', testDb);

    const { sessions, documents } = await listAnalyticsRecords(testDb);
    expect(sessions).toHaveLength(1);
    expect(sessions[0].operatorEdits).toBeUndefined();
    expect(documents).toHaveLength(1);
    expect(documents[0].extractedText).toBeUndefined();
    expect(documents[0].extractedName).toBeUndefined();
    expect(documents[0].fileName).toBeUndefined();
  });

  it('exports privacy-safe CSV and PDF without individual session IDs or PII', () => {
    const cohort = makeSyntheticCohort();
    const insights = computeOperationalInsights(cohort, { schemeConfig });

    const csv = buildInsightsCsv(insights, {
      filters: { dateRange: 'all', schemeId: 'annapurna-yojana' },
      generatedAt: '2026-12-05T12:00:00Z',
    });

    expect(csv).toContain('Total Assistance Sessions,5');
    expect(csv).not.toContain('SS-SYN-1');

    const pdfModel = buildInsightsPdfModel(insights, { language: 'bn' });
    const pdfRes = buildDocumentPdf(pdfModel, 'bn');
    expect(pdfRes.filename).toContain('sohoj-seva-insights');
    const header = new TextDecoder().decode(
      new Uint8Array(pdfRes.arrayBuffer).slice(0, 5)
    );
    expect(header).toBe('%PDF-');
  });
});

import { DOCUMENT_STATUSES } from '../documents/documentStatuses';

export const DEFAULT_MIN_COHORT_THRESHOLD = 5;

function parseDateIso(value) {
  if (!value || typeof value !== 'string') return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function toDayKey(value) {
  const d = parseDateIso(value);
  return d ? d.toISOString().slice(0, 10) : null;
}

function deduplicateSessions(sessions = []) {
  const map = new Map();
  for (const s of sessions) {
    if (!s || typeof s.id !== 'string' || !s.id.trim()) continue;
    const prev = map.get(s.id);
    if (!prev) {
      map.set(s.id, s);
    } else {
      const prevTime = parseDateIso(prev.updatedAt)?.getTime() ?? 0;
      const curTime = parseDateIso(s.updatedAt)?.getTime() ?? 0;
      if (curTime >= prevTime) {
        map.set(s.id, s);
      }
    }
  }
  return Array.from(map.values());
}

function groupDocsBySession(documents = [], validSessionIds) {
  const bySession = new Map();
  for (const doc of documents) {
    if (!doc || !validSessionIds.has(doc.sessionId)) continue;
    if (!bySession.has(doc.sessionId)) {
      bySession.set(doc.sessionId, new Map());
    }
    bySession.get(doc.sessionId).set(doc.docId, doc);
  }
  return bySession;
}

function classifySessionReadiness(sessionDocsMap, requiredDocIds) {
  let missingCount = 0;
  let needsReviewCount = 0;
  let ocrFailureCount = 0;
  let reviewedCount = 0;

  for (const docId of requiredDocIds) {
    const rec = sessionDocsMap?.get(docId);
    const status = rec?.status || DOCUMENT_STATUSES.MISSING;

    if (status === DOCUMENT_STATUSES.REVIEWED) {
      reviewedCount += 1;
    } else if (status === DOCUMENT_STATUSES.UNABLE_TO_PROCESS) {
      ocrFailureCount += 1;
    } else if (
      status === DOCUMENT_STATUSES.NEEDS_REVIEW ||
      status === DOCUMENT_STATUSES.PROCESSING
    ) {
      needsReviewCount += 1;
    } else {
      missingCount += 1;
    }
  }

  const isComplete =
    requiredDocIds.length > 0 && reviewedCount === requiredDocIds.length;
  const hasMissing = missingCount > 0;
  const hasNeedsReview = needsReviewCount > 0;
  const hasOcrFailure = ocrFailureCount > 0;

  return {
    isComplete,
    hasMissing,
    hasNeedsReview,
    hasOcrFailure,
    missingCount,
    needsReviewCount,
    ocrFailureCount,
    reviewedCount,
  };
}

/**
 * Pure, privacy-preserving operational insights aggregator.
 * Never exposes session IDs, applicant names, or document text.
 */
export function computeOperationalInsights(
  { sessions = [], documents = [] } = {},
  {
    filters = {},
    schemeConfig = null,
    minCohortThreshold = DEFAULT_MIN_COHORT_THRESHOLD,
    referenceDate = new Date(),
  } = {}
) {
  const uniqueSessions = deduplicateSessions(sessions);
  const validSessionIds = new Set(uniqueSessions.map((s) => s.id));
  const docsBySession = groupDocsBySession(documents, validSessionIds);

  const requiredDocs = Array.isArray(schemeConfig?.requiredDocuments)
    ? schemeConfig.requiredDocuments
    : [];
  const requiredDocIds = requiredDocs.map((d) => d.id);
  const docLabelMap = new Map(requiredDocs.map((d) => [d.id, d.label]));

  const dateRange = filters.dateRange || 'all';
  const schemeFilter = filters.schemeId || 'all';
  const assessmentFilter = filters.assessmentStatus || 'all';
  const docReadinessFilter = filters.documentReadinessStatus || 'all';

  let cutoffMs = null;
  if (dateRange === '7d' || dateRange === '30d') {
    const days = dateRange === '7d' ? 7 : 30;
    const ref = referenceDate instanceof Date ? referenceDate : new Date(referenceDate);
    cutoffMs = ref.getTime() - days * 24 * 60 * 60 * 1000;
  }

  const enriched = [];
  let missingDateCount = 0;

  for (const session of uniqueSessions) {
    if (schemeFilter !== 'all' && session.schemeId !== schemeFilter) {
      continue;
    }

    const createdDate = parseDateIso(session.createdAt);
    if (!createdDate) {
      missingDateCount += 1;
      if (cutoffMs !== null) continue;
    } else if (cutoffMs !== null && createdDate.getTime() < cutoffMs) {
      continue;
    }

    const outcome = session.overallOutcome || 'not_evaluated';
    if (assessmentFilter !== 'all' && outcome !== assessmentFilter) {
      continue;
    }

    const sessionDocsMap = docsBySession.get(session.id);
    const readiness = classifySessionReadiness(sessionDocsMap, requiredDocIds);

    if (docReadinessFilter === 'complete' && !readiness.isComplete) continue;
    if (docReadinessFilter === 'missing_docs' && !readiness.hasMissing) continue;
    if (docReadinessFilter === 'needs_review' && !readiness.hasNeedsReview) continue;
    if (docReadinessFilter === 'ocr_failed' && !readiness.hasOcrFailure) continue;

    enriched.push({ session, outcome, readiness, sessionDocsMap });
  }

  const totalSessions = enriched.length;
  const cohortSuppressed =
    totalSessions > 0 && totalSessions < minCohortThreshold;

  const overview = {
    totalSessions,
    completedAssessments: 0,
    awaitingReviewAssessments: 0,
    completeChecklistSessions: 0,
    missingDocumentSessions: 0,
    manualReviewSessions: 0,
  };

  const outcomes = {
    preliminary_eligible: 0,
    potentially_ineligible: 0,
    incomplete_or_manual_review: 0,
    not_evaluated: 0,
  };

  const missingDocTypeCounts = new Map();
  const docStatusCounts = {
    reviewed: 0,
    needs_review: 0,
    unable_to_process: 0,
    missing: 0,
  };

  const trendMap = new Map();
  const ensureTrendBucket = (dayKey) => {
    if (!dayKey) return null;
    if (!trendMap.has(dayKey)) {
      trendMap.set(dayKey, {
        date: dayKey,
        sessionsCreated: 0,
        assessmentsCompleted: 0,
        checklistsReady: 0,
        pendingReview: 0,
      });
    }
    return trendMap.get(dayKey);
  };

  for (const { session, outcome, readiness, sessionDocsMap } of enriched) {
    if (session.hasAssessmentResult) {
      overview.completedAssessments += 1;
    }
    if (
      !session.hasAssessmentResult ||
      outcome === 'incomplete_or_manual_review'
    ) {
      overview.awaitingReviewAssessments += 1;
    }
    if (readiness.isComplete) {
      overview.completeChecklistSessions += 1;
    }
    if (readiness.hasMissing) {
      overview.missingDocumentSessions += 1;
    }

    const needsManualReview =
      outcome === 'incomplete_or_manual_review' ||
      readiness.hasNeedsReview ||
      readiness.hasOcrFailure;
    if (needsManualReview) {
      overview.manualReviewSessions += 1;
    }

    if (Object.hasOwn(outcomes, outcome)) {
      outcomes[outcome] += 1;
    } else {
      outcomes.not_evaluated += 1;
    }

    for (const docId of requiredDocIds) {
      const rec = sessionDocsMap?.get(docId);
      const status = rec?.status || DOCUMENT_STATUSES.MISSING;

      if (status === DOCUMENT_STATUSES.REVIEWED) {
        docStatusCounts.reviewed += 1;
      } else if (status === DOCUMENT_STATUSES.UNABLE_TO_PROCESS) {
        docStatusCounts.unable_to_process += 1;
      } else if (
        status === DOCUMENT_STATUSES.NEEDS_REVIEW ||
        status === DOCUMENT_STATUSES.PROCESSING
      ) {
        docStatusCounts.needs_review += 1;
      } else {
        docStatusCounts.missing += 1;
        missingDocTypeCounts.set(
          docId,
          (missingDocTypeCounts.get(docId) || 0) + 1
        );
      }
    }

    const createdDay = toDayKey(session.createdAt);
    const updatedDay = toDayKey(session.updatedAt) || createdDay;

    const createdBucket = ensureTrendBucket(createdDay);
    if (createdBucket) {
      createdBucket.sessionsCreated += 1;
    }

    const updatedBucket = ensureTrendBucket(updatedDay);
    if (updatedBucket) {
      if (session.hasAssessmentResult) {
        updatedBucket.assessmentsCompleted += 1;
      }
      if (readiness.isComplete) {
        updatedBucket.checklistsReady += 1;
      }
      if (needsManualReview) {
        updatedBucket.pendingReview += 1;
      }
    }
  }

  const missingByDocType = Array.from(missingDocTypeCounts.entries())
    .map(([docId, count]) => ({
      docId,
      label: docLabelMap.get(docId) || { en: docId, bn: docId },
      count,
    }))
    .sort((a, b) => b.count - a.count);

  const trendSeries = Array.from(trendMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return {
    overview,
    cohortSuppressed,
    minCohortThreshold,
    missingDateCount,
    documentIssues: cohortSuppressed
      ? { suppressed: true }
      : {
          suppressed: false,
          missingByDocType,
          awaitingReviewCount: docStatusCounts.needs_review,
          ocrFailureCount: docStatusCounts.unable_to_process,
          manualReviewDocCount:
            docStatusCounts.needs_review + docStatusCounts.unable_to_process,
          statusDistribution: docStatusCounts,
        },
    eligibilityOverview: cohortSuppressed
      ? { suppressed: true }
      : {
          suppressed: false,
          outcomes,
        },
    trends: {
      insufficientData: cohortSuppressed || trendSeries.length < 2,
      series: cohortSuppressed ? [] : trendSeries,
    },
  };
}

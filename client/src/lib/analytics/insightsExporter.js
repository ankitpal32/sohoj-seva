import { buildDocumentPdf, downloadPdfBlob } from '../documents/pdfGenerator';

function escapeCsvCell(val) {
  const str = String(val ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates a privacy-safe aggregate CSV string (never contains session IDs or PII).
 */
export function buildInsightsCsv(insights, { filters = {}, generatedAt = new Date().toISOString() } = {}) {
  const dateStr = generatedAt.slice(0, 10);
  const rows = [
    ['Sohoj Seva — Privacy-Safe Operational Insights (Local Help-Desk Observations)'],
    ['Generated Date', dateStr],
    ['Date Filter', filters.dateRange || 'all'],
    ['Scheme Filter', filters.schemeId || 'all'],
    ['Cohort Suppressed (< threshold)', String(Boolean(insights.cohortSuppressed))],
    [],
    ['Metric', 'Count', 'Definition'],
    ['Total Assistance Sessions', insights.overview.totalSessions, 'Unique local sessions matching filters'],
    ['Completed Eligibility Assessments', insights.overview.completedAssessments, 'Sessions with evaluated preliminary assessment'],
    ['Assessments Awaiting Review', insights.overview.awaitingReviewAssessments, 'Not evaluated or incomplete/manual review'],
    ['Complete Document Checklists', insights.overview.completeChecklistSessions, 'All required documents operator-reviewed'],
    ['Sessions with Missing Documents', insights.overview.missingDocumentSessions, 'At least one required document missing'],
    ['Sessions Requiring Manual Review', insights.overview.manualReviewSessions, 'Assessment or document flagged for manual review'],
  ];

  if (!insights.cohortSuppressed && !insights.eligibilityOverview.suppressed) {
    rows.push([]);
    rows.push(['Preliminary Outcome', 'Count']);
    for (const [key, count] of Object.entries(insights.eligibilityOverview.outcomes)) {
      rows.push([key, count]);
    }
  }

  return rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n');
}

export function downloadInsightsCsv(csvContent, filename = 'sohoj-seva-insights.csv') {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Builds and optionally downloads a privacy-safe aggregate Insights PDF using the existing A4 PDF pipeline.
 */
export function buildInsightsPdfModel(insights, { language = 'en', filters = {}, generatedAt = new Date().toISOString() } = {}) {
  const lang = language === 'bn' ? 'bn' : 'en';
  return {
    docType: 'insights_report',
    language: lang,
    status: insights.cohortSuppressed ? 'cohort_suppressed' : 'aggregate_ready',
    branding: {
      name: lang === 'bn' ? 'সহজ সেবা (Sohoj Seva)' : 'Sohoj Seva (সহজ সেবা)',
      disclaimer:
        lang === 'bn'
          ? 'স্থানীয় হেল্প-ডেস্ক পর্যবেক্ষণ — এটি কোনো কেন্দ্রীয় পঞ্চায়েত ডেটাসেট বা সরকারি অনুমোদনের প্রতিবেদন নয়।'
          : 'Local help-desk operational observations — not a centralized Panchayat dataset or official government rejection report.',
    },
    schemeName:
      filters.schemeId && filters.schemeId !== 'all'
        ? filters.schemeId
        : lang === 'bn'
          ? 'সকল প্রকল্প'
          : 'All Schemes',
    sessionId: 'AGGREGATE-LOCAL',
    generatedDate: generatedAt.slice(0, 10),
    insights,
  };
}

export function exportInsightsPdf(insights, options = {}) {
  const model = buildInsightsPdfModel(insights, options);
  const { blob, filename } = buildDocumentPdf(model, model.language);
  downloadPdfBlob(blob, filename);
}

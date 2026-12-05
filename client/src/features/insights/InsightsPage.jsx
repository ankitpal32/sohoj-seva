import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Download,
  FilePlus2,
  FolderSearch,
  HardDrive,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { getSchemeConfig } from '../../lib/eligibility/schemeLoader';
import { listAnalyticsRecords } from '../../lib/storage/sessionRepository';
import { computeOperationalInsights } from '../../lib/analytics/insightsAggregator';
import {
  buildInsightsCsv,
  downloadInsightsCsv,
  exportInsightsPdf,
} from '../../lib/analytics/insightsExporter';
import EmptyState from '../../components/common/EmptyState';

const DEFAULT_FILTERS = {
  dateRange: 'all',
  schemeId: 'all',
  assessmentStatus: 'all',
  documentReadinessStatus: 'all',
};

function HorizontalBarRow({ label, count, maxCount, tone = 'bg-[#166534]' }) {
  const pct = maxCount > 0 ? Math.round((count / maxCount) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="truncate font-medium text-slate-800">{label}</span>
        <span className="shrink-0 font-semibold text-slate-900">{count}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${tone}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function InsightsPage() {
  const { language, t } = useLanguage();
  const lang = language === 'bn' ? 'bn' : 'en';
  const isOnline = useOnlineStatus();
  const schemeConfig = useMemo(() => getSchemeConfig('annapurna-yojana'), []);

  const [rawRecords, setRawRecords] = useState({ sessions: [], documents: [] });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const data = await listAnalyticsRecords();
      setRawRecords(data);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const insights = useMemo(
    () =>
      computeOperationalInsights(rawRecords, {
        filters,
        schemeConfig,
      }),
    [rawRecords, filters, schemeConfig]
  );

  const handleExportCsv = () => {
    const csv = buildInsightsCsv(insights, { filters });
    downloadInsightsCsv(csv);
  };

  const handleExportPdf = () => {
    exportInsightsPdf(insights, { language: lang, filters });
  };

  const modeLabel = isOnline ? t.status.online : t.status.offline;
  const metricCards = [
    { label: t.insights.metrics.totalSessions, value: insights.overview.totalSessions },
    { label: t.insights.metrics.completedAssessments, value: insights.overview.completedAssessments },
    { label: t.insights.metrics.awaitingReview, value: insights.overview.awaitingReviewAssessments },
    { label: t.insights.metrics.completeChecklists, value: insights.overview.completeChecklistSessions },
    { label: t.insights.metrics.missingDocs, value: insights.overview.missingDocumentSessions },
    { label: t.insights.metrics.manualReview, value: insights.overview.manualReviewSessions },
  ];

  const maxOutcomeCount = !insights.eligibilityOverview.suppressed
    ? Math.max(1, ...Object.values(insights.eligibilityOverview.outcomes))
    : 1;

  const maxDocIssueCount =
    !insights.documentIssues.suppressed &&
    insights.documentIssues.missingByDocType.length > 0
      ? Math.max(1, ...insights.documentIssues.missingByDocType.map((d) => d.count))
      : 1;

  return (
    <div className="space-y-6">
      {/* Header & Data Source Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {t.insights.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {t.insights.subtitle}
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={insights.overview.totalSessions === 0}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 sm:min-h-9 sm:flex-none"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.insights.exportCsvBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={insights.overview.totalSessions === 0}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#D95A00] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#B34700] disabled:opacity-50 sm:min-h-9 sm:flex-none"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.insights.exportPdfBtn}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-slate-700">
          <HardDrive className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#166534]" aria-hidden="true" />
          <span>{t.insights.dataSourceBanner.replace('{{mode}}', modeLabel)}</span>
        </div>

        {/* Filters */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="filter-date" className="block text-[11px] font-semibold text-slate-600">
              {t.insights.filters.dateRange}
            </label>
            <select
              id="filter-date"
              value={filters.dateRange}
              onChange={(e) => setFilters((f) => ({ ...f, dateRange: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="all">{t.insights.filters.dateOptions.all}</option>
              <option value="7d">{t.insights.filters.dateOptions['7d']}</option>
              <option value="30d">{t.insights.filters.dateOptions['30d']}</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-scheme" className="block text-[11px] font-semibold text-slate-600">
              {t.insights.filters.scheme}
            </label>
            <select
              id="filter-scheme"
              value={filters.schemeId}
              onChange={(e) => setFilters((f) => ({ ...f, schemeId: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="all">{t.insights.filters.allSchemes}</option>
              <option value={schemeConfig.schemeId}>{schemeConfig.name[lang]}</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-assessment" className="block text-[11px] font-semibold text-slate-600">
              {t.insights.filters.assessmentStatus}
            </label>
            <select
              id="filter-assessment"
              value={filters.assessmentStatus}
              onChange={(e) =>
                setFilters((f) => ({ ...f, assessmentStatus: e.target.value }))
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="all">{t.insights.filters.dateOptions.all}</option>
              {Object.entries(t.insights.outcomeLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-docs" className="block text-[11px] font-semibold text-slate-600">
              {t.insights.filters.docReadiness}
            </label>
            <select
              id="filter-docs"
              value={filters.documentReadinessStatus}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  documentReadinessStatus: e.target.value,
                }))
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
            >
              {Object.entries(t.insights.filters.docOptions).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.insights.filters.resetBtn}</span>
            </button>
          </div>
        </div>
      </section>

      {loadError && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
          {t.insights.errorText}
        </div>
      )}

      {loading ? (
        <section className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          {t.insights.loadingText}
        </section>
      ) : (
        <>
          {/* Overview Metrics */}
          <section className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
            {metricCards.map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <p className="text-[11px] font-semibold text-slate-500">{m.label}</p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">{m.value}</p>
              </div>
            ))}
          </section>

          {insights.overview.totalSessions === 0 ? (
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <EmptyState
                icon={FolderSearch}
                title={t.insights.categoriesEmptyTitle}
                description={t.insights.categoriesEmptyDesc}
                action={
                  <Link
                    to="/operator/new-session"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#D95A00] px-4 py-2 text-xs font-bold text-white hover:bg-[#B34700]"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.insights.emptyAction}</span>
                  </Link>
                }
              />
            </section>
          ) : (
            <>
              {/* Cohort Suppression Notice */}
              {insights.cohortSuppressed && (
                <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                    <div>
                      <h3 className="text-sm font-semibold text-amber-950">
                        {t.insights.cohortSuppressedTitle}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-amber-900">
                        {t.insights.cohortSuppressedDesc.replace(
                          '{{threshold}}',
                          String(insights.minCohortThreshold)
                        )}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Document Issues & Eligibility Overview */}
              {!insights.cohortSuppressed && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h3 className="text-base font-semibold text-slate-900">
                      {t.insights.categoriesTitle}
                    </h3>
                    <div className="mt-4 space-y-3">
                      {insights.documentIssues.missingByDocType.map((doc) => (
                        <HorizontalBarRow
                          key={doc.docId}
                          label={doc.label[lang]}
                          count={doc.count}
                          maxCount={maxDocIssueCount}
                          tone="bg-amber-600"
                        />
                      ))}
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 text-xs">
                      {Object.entries(insights.documentIssues.statusDistribution).map(
                        ([statusKey, count]) => (
                          <div
                            key={statusKey}
                            className="flex items-center justify-between rounded-md bg-slate-50 px-2.5 py-1.5"
                          >
                            <span className="text-slate-600">
                              {t.insights.docStatusLabels[statusKey]}
                            </span>
                            <span className="font-bold text-slate-900">{count}</span>
                          </div>
                        )
                      )}
                    </div>
                  </section>

                  <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h3 className="text-base font-semibold text-slate-900">
                      {t.insights.filters.assessmentStatus}
                    </h3>
                    <div className="mt-4 space-y-3">
                      {Object.entries(insights.eligibilityOverview.outcomes).map(
                        ([key, count]) => (
                          <HorizontalBarRow
                            key={key}
                            label={t.insights.outcomeLabels[key]}
                            count={count}
                            maxCount={maxOutcomeCount}
                            tone={
                              key === 'preliminary_eligible'
                                ? 'bg-[#166534]'
                                : key === 'potentially_ineligible'
                                  ? 'bg-red-600'
                                  : 'bg-amber-600'
                            }
                          />
                        )
                      )}
                    </div>
                  </section>
                </div>
              )}

              {/* Operational Trends */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-slate-900">
                    {t.insights.trendsTitle}
                  </h3>
                </div>

                {insights.trends.insufficientData ? (
                  <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                    <p className="text-xs font-semibold text-slate-800">
                      {t.insights.insufficientTrendTitle}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      {t.insights.insufficientTrendDesc.replace(
                        '{{threshold}}',
                        String(insights.minCohortThreshold)
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-3 font-semibold">Date</th>
                          <th className="py-2 px-2 font-semibold">{t.insights.trendLabels.sessionsCreated}</th>
                          <th className="py-2 px-2 font-semibold">{t.insights.trendLabels.assessmentsCompleted}</th>
                          <th className="py-2 px-2 font-semibold">{t.insights.trendLabels.checklistsReady}</th>
                          <th className="py-2 pl-2 font-semibold">{t.insights.trendLabels.pendingReview}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {insights.trends.series.map((row) => (
                          <tr key={row.date}>
                            <td className="py-2 pr-3 font-medium text-slate-800">{row.date}</td>
                            <td className="py-2 px-2">{row.sessionsCreated}</td>
                            <td className="py-2 px-2">{row.assessmentsCompleted}</td>
                            <td className="py-2 px-2">{row.checklistsReady}</td>
                            <td className="py-2 pl-2">{row.pendingReview}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </>
      )}

      {/* Clear Distinction: Local Readiness vs Official Rejection */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
          <h3 className="text-base font-semibold text-slate-900">
            {t.insights.distinctionTitle}
          </h3>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
            <h4 className="text-sm font-semibold text-[#14532d]">
              {t.insights.detectedTitle}
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
              {t.insights.detectedDesc}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h4 className="text-sm font-semibold text-slate-900">
              {t.insights.rejectedTitle}
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
              {t.insights.rejectedDesc}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  FolderClock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { getSchemeConfig } from '../../lib/eligibility/schemeLoader';
import { listAnalyticsRecords } from '../../lib/storage/sessionRepository';
import { computeOperationalInsights } from '../../lib/analytics/insightsAggregator';
import EmptyState from '../../components/common/EmptyState';

/**
 * Gram Panchayat Staff / Supervisor Overview.
 * Strictly aggregated non-PII operational view (uses listAnalyticsRecords only).
 * Clearly labelled as a demonstration interface (not authentication/RBAC).
 */
export default function SupervisorPage() {
  const { language, t } = useLanguage();
  const lang = language === 'bn' ? 'bn' : 'en';
  const s = t.supervisor;
  const schemeConfig = useMemo(() => getSchemeConfig('annapurna-yojana'), []);

  const [rawRecords, setRawRecords] = useState({ sessions: [], documents: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listAnalyticsRecords()
      .then((data) => {
        if (active) setRawRecords(data);
      })
      .catch(() => {
        if (active) setRawRecords({ sessions: [], documents: [] });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const insights = useMemo(
    () => computeOperationalInsights(rawRecords, { schemeConfig }),
    [rawRecords, schemeConfig]
  );

  const cards = [
    { label: s.metrics.totalSessions, value: insights.overview.totalSessions },
    { label: s.metrics.completedAssessments, value: insights.overview.completedAssessments },
    { label: s.metrics.pendingReviews, value: insights.overview.manualReviewSessions },
    { label: s.metrics.completeChecklists, value: insights.overview.completeChecklistSessions },
    { label: s.metrics.missingDocSessions, value: insights.overview.missingDocumentSessions },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#F7E5D2] bg-[#FDF8F3] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#F5A000] bg-white px-3 py-0.5 text-xs font-semibold text-[#702900]">
              {s.badge}
            </span>
            <h1 className="mt-2 text-2xl font-bold text-[#702900]">{s.title}</h1>
            <p className="mt-1 text-sm text-[#702900]/80">{s.subtitle}</p>
          </div>

          <Link
            to="/operator"
            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#B34700] sm:w-auto"
          >
            <span>{s.openOperatorBtn}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#F5A000] bg-white px-3.5 py-2.5 text-xs text-[#702900]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D95A00]" aria-hidden="true" />
          <span>{s.demoAuthNotice}</span>
        </div>
      </section>

      {loading ? (
        <section className="rounded-xl border border-[#F7E5D2] bg-white p-8 text-center text-sm text-[#702900]/70">
          {t.insights.loadingText}
        </section>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
            {cards.map((c) => (
              <div
                key={c.label}
                className="rounded-xl border border-[#F7E5D2] bg-white p-4"
              >
                <p className="text-[11px] font-semibold text-[#702900]/75">
                  {c.label}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-[#702900]">
                  {c.value}
                </p>
              </div>
            ))}
          </section>

          {insights.overview.totalSessions === 0 ? (
            <section className="rounded-xl border border-[#F7E5D2] bg-white p-6">
              <EmptyState
                icon={FolderClock}
                title={s.emptyTitle}
                description={s.emptyDesc}
                action={
                  <Link
                    to="/operator"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#D95A00] px-4 py-2 text-xs font-bold text-white hover:bg-[#B34700]"
                  >
                    <span>{s.openOperatorBtn}</span>
                  </Link>
                }
              />
            </section>
          ) : insights.cohortSuppressed ? (
            <section className="rounded-xl border border-[#F5A000] bg-[#FDF8F3] p-5">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#D95A00]" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-bold text-[#702900]">
                    {t.insights.cohortSuppressedTitle}
                  </h2>
                  <p className="mt-1 text-xs text-[#702900]/85">
                    {t.insights.cohortSuppressedDesc.replace(
                      '{{threshold}}',
                      String(insights.minCohortThreshold)
                    )}
                  </p>
                </div>
              </div>
            </section>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="rounded-xl border border-[#F7E5D2] bg-white p-5">
                <h2 className="text-base font-bold text-[#702900]">
                  {s.missingCategoriesTitle}
                </h2>
                <ul className="mt-4 space-y-2.5 text-xs">
                  {insights.documentIssues.missingByDocType.map((doc) => (
                    <li
                      key={doc.docId}
                      className="flex items-center justify-between rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] px-3 py-2"
                    >
                      <span className="font-medium text-[#702900]">
                        {doc.label[lang]}
                      </span>
                      <span className="font-bold text-[#D95A00]">{doc.count}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border border-[#F7E5D2] bg-white p-5">
                <h2 className="text-base font-bold text-[#702900]">
                  {s.readinessTitle}
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                  {Object.entries(insights.documentIssues.statusDistribution).map(
                    ([k, count]) => (
                      <div
                        key={k}
                        className="flex items-center justify-between rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] px-3 py-2.5"
                      >
                        <span className="text-[#702900]/80">
                          {t.insights.docStatusLabels[k]}
                        </span>
                        <span className="font-bold text-[#702900]">{count}</span>
                      </div>
                    )
                  )}
                </div>
              </section>

              <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 lg:col-span-2">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4.5 w-4.5 text-[#D95A00]" aria-hidden="true" />
                  <h2 className="text-base font-bold text-[#702900]">
                    {s.trendsTitle}
                  </h2>
                </div>
                {insights.trends.insufficientData ? (
                  <p className="mt-3 text-xs text-[#702900]/75">
                    {t.insights.insufficientTrendDesc.replace(
                      '{{threshold}}',
                      String(insights.minCohortThreshold)
                    )}
                  </p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#F7E5D2] text-[#702900]/75">
                          <th className="py-2 pr-3 font-semibold">Date</th>
                          <th className="py-2 px-2 font-semibold">{t.insights.trendLabels.sessionsCreated}</th>
                          <th className="py-2 px-2 font-semibold">{t.insights.trendLabels.assessmentsCompleted}</th>
                          <th className="py-2 px-2 font-semibold">{t.insights.trendLabels.checklistsReady}</th>
                          <th className="py-2 pl-2 font-semibold">{t.insights.trendLabels.pendingReview}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F7E5D2]">
                        {insights.trends.series.map((row) => (
                          <tr key={row.date}>
                            <td className="py-2 pr-3 font-medium">{row.date}</td>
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
            </div>
          )}
        </>
      )}
    </div>
  );
}

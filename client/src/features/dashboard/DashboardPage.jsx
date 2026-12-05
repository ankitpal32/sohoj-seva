import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FilePlus2,
  FolderClock,
  FileCheck2,
  BookOpenText,
  BarChart3,
  ArrowRight,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import {
  SESSION_STATUSES,
  listSessions,
} from '../../lib/storage/sessionRepository';
import { listSchemeCatalog } from '../../lib/eligibility/schemeLoader';

export default function DashboardPage() {
  const { t } = useLanguage();
  const isOnline = useOnlineStatus();
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    let active = true;
    listSessions()
      .then((rows) => {
        if (active) setSessions(rows);
      })
      .catch(() => {
        if (active) setSessions([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const checklistsReadyCount = sessions.filter(
    (s) => s.status === SESSION_STATUSES.CHECKLIST_READY
  ).length;

  const summaryCards = [
    {
      label: t.dashboard.stats.totalSessions,
      value: String(sessions.length),
      note: t.dashboard.stats.totalSessionsNote,
      icon: FolderClock,
    },
    {
      label: t.dashboard.stats.draftsPrepared,
      value: String(checklistsReadyCount),
      note: t.dashboard.stats.draftsPreparedNote,
      icon: FileCheck2,
    },
    {
      label: t.dashboard.stats.schemesAvailable,
      value: String(listSchemeCatalog().length),
      note: t.dashboard.stats.schemesAvailableNote,
      icon: BookOpenText,
    },
  ];

  const recentSessions = sessions.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Welcome Header & Primary Action */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold tracking-tight text-[#702900] sm:text-2xl">
              {t.dashboard.title}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[#702900]/80">
              {t.dashboard.subtitle}
            </p>
          </div>
          <Link
            to="/operator/new-session"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B34700]"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>{t.dashboard.primaryAction}</span>
          </Link>
        </div>
      </section>

      {/* Honest Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-[#F7E5D2] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-[#702900]/75">
                  {card.label}
                </span>
                <Icon className="h-4.5 w-4.5 text-[#D95A00]" aria-hidden="true" />
              </div>
              <p className="mt-2 text-3xl font-bold tracking-tight text-[#702900]">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[#702900]/70">{card.note}</p>
            </div>
          );
        })}
      </section>

      {/* Connection / Offline Shell Status */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F7E5D2] text-[#702900]">
              {isOnline ? (
                <Wifi className="h-4.5 w-4.5 text-[#D95A00]" aria-hidden="true" />
              ) : (
                <WifiOff className="h-4.5 w-4.5 text-[#702900]" aria-hidden="true" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#702900]">
                {t.dashboard.connectivityTitle}
              </h3>
              <p className="mt-0.5 text-sm text-[#702900]/80">
                {isOnline
                  ? t.dashboard.connectivityOnlineDesc
                  : t.dashboard.connectivityOfflineDesc}
              </p>
            </div>
          </div>
          <div className="shrink-0">
            <StatusBadge isOnline={isOnline} />
          </div>
        </div>
      </section>

      {/* Main Content Grid: Recent Sessions + Previews */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Sessions */}
        <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-[#702900]">
              {t.dashboard.recentSessions.title}
            </h3>
            <Link
              to="/operator/sessions"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#D95A00] hover:underline"
            >
              <span>{t.dashboard.recentSessions.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {recentSessions.length === 0 ? (
            <EmptyState
              icon={FolderClock}
              title={t.dashboard.recentSessions.emptyTitle}
              description={t.dashboard.recentSessions.emptyDesc}
              action={
                <Link
                  to="/operator/new-session"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D95A00] bg-white px-3.5 py-2 text-xs font-bold text-[#D95A00] transition-colors hover:bg-[#FDF8F3]"
                >
                  <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.dashboard.recentSessions.emptyAction}</span>
                </Link>
              }
            />
          ) : (
            <ul className="space-y-2.5">
              {recentSessions.map((session) => (
                <li
                  key={session.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#702900]">
                      {session.id}
                    </p>
                    <p className="text-xs text-[#702900]/75">
                      {session.status} •{' '}
                      {session.updatedAt.slice(0, 16).replace('T', ' ')}
                    </p>
                  </div>
                  <Link
                    to={`/operator/new-session/workflow?sessionId=${encodeURIComponent(
                      session.id
                    )}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#D95A00] hover:underline"
                  >
                    <span>{t.storage.reopenBtn}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Right Column: Scheme Preview & Insights Preview */}
        <div className="space-y-6">
          <section className="rounded-xl border border-[#F7E5D2] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#702900]">
                {t.dashboard.schemePreview.title}
              </h3>
              <span className="rounded-full border border-[#F5A000] bg-[#FDF8F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#702900]">
                {t.dashboard.schemePreview.badge}
              </span>
            </div>
            <div className="mt-4 rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] p-4">
              <p className="text-sm font-bold text-[#702900]">
                {t.dashboard.schemePreview.schemeName}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#702900]/80">
                {t.dashboard.schemePreview.schemeDesc}
              </p>
            </div>
            <Link
              to="/operator/schemes"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#D95A00] hover:underline"
            >
              <span>{t.dashboard.schemePreview.cta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </section>

          <section className="rounded-xl border border-[#F7E5D2] bg-white p-5">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4.5 w-4.5 text-[#D95A00]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#702900]">
                {t.dashboard.insightsPreview.title}
              </h3>
            </div>
            <div className="mt-3 rounded-lg border border-dashed border-[#F5A000] bg-[#FDF8F3] p-4">
              <p className="text-xs font-bold text-[#702900]">
                {t.dashboard.insightsPreview.emptyTitle}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#702900]/80">
                {t.dashboard.insightsPreview.emptyDesc}
              </p>
            </div>
            <Link
              to="/operator/insights"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#D95A00] hover:underline"
            >
              <span>{t.dashboard.insightsPreview.cta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

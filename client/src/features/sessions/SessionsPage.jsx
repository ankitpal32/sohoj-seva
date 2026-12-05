import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  FolderClock,
  FilePlus2,
  Trash2,
  ArrowRight,
  HardDrive,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import EmptyState from '../../components/common/EmptyState';
import {
  SESSION_STATUSES,
  deleteSession,
  listSessions,
  saveSessionPatch,
} from '../../lib/storage/sessionRepository';
import {
  clearSyntheticDemoSessions,
  isSyntheticDemoSessionId,
  seedSyntheticDemoSessions,
} from '../../lib/storage/demoSeeder';

const FILTER_KEYS = [
  'all',
  SESSION_STATUSES.IN_PROGRESS,
  SESSION_STATUSES.CHECKLIST_READY,
  SESSION_STATUSES.SUBMITTED_EXTERNALLY,
  SESSION_STATUSES.FOLLOW_UP_NEEDED,
];

export default function SessionsPage() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await listSessions({
        search: searchQuery,
        status: statusFilter,
      });
      setSessions(rows);
    } catch {
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleDelete = async (sessionId) => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(t.storage.deleteConfirm)
    ) {
      return;
    }
    try {
      await deleteSession(sessionId);
      await loadSessions();
    } catch {
      // Ignore delete failures gracefully
    }
  };

  const handleLoadDemo = async () => {
    await seedSyntheticDemoSessions();
    await loadSessions();
  };

  const handleResetDemo = async () => {
    await clearSyntheticDemoSessions();
    await loadSessions();
  };

  const handleStatusChange = async (sessionId, nextStatus) => {
    try {
      await saveSessionPatch(sessionId, { status: nextStatus });
      await loadSessions();
    } catch {
      // Handled gracefully if storage is unavailable
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {t.sessions.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t.sessions.subtitle}</p>
          </div>
          <Link
            to="/operator/new-session"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B34700]"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>{t.sessions.emptyAction}</span>
          </Link>
        </div>

        {/* Local Storage Privacy Notice */}
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
          <HardDrive className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#166534]" aria-hidden="true" />
          <span>{t.storage.localNotice}</span>
        </div>

        {/* Controlled Synthetic Demo Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs">
          <span className="font-medium text-amber-950">{t.sessions.demoBarTitle}</span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleLoadDemo}
              className="rounded-md border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100"
            >
              {t.sessions.demoLoadBtn}
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
            >
              {t.sessions.demoResetBtn}
            </button>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.sessions.searchPlaceholder}
              aria-label={t.sessions.searchPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:outline-none"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label={t.sessions.filterLabel}
          >
            {FILTER_KEYS.map((key) => {
              const active = statusFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  aria-pressed={active}
                  className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors sm:min-h-8 ${
                    active
                      ? 'border-[#D95A00] bg-[#F7E5D2] text-[#702900]'
                      : 'border-[#F7E5D2] bg-white text-[#702900]/80 hover:bg-[#FDF8F3]'
                  }`}
                >
                  {t.sessions.filters[key]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Session List or Honest Empty State */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        {!loading && sessions.length === 0 ? (
          <EmptyState
            icon={FolderClock}
            title={t.sessions.emptyTitle}
            description={t.sessions.emptyDesc}
            action={
              <Link
                to="/operator/new-session"
                className="inline-flex items-center gap-2 rounded-lg bg-[#D95A00] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#B34700]"
              >
                <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.sessions.emptyAction}</span>
              </Link>
            }
          />
        ) : (
          <ul className="space-y-3">
            {sessions.map((session) => (
              <li
                key={session.id}
                className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {session.id}
                    </span>
                    {isSyntheticDemoSessionId(session.id) && (
                      <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        {t.sessions.demoBadge}
                      </span>
                    )}
                    <span className="rounded-full border border-[#F7E5D2] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#702900]">
                      {t.sessions.statusLabels?.[session.status] || session.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#702900]/75">
                    {session.schemeId} (v{session.schemeVersion}) •{' '}
                    {session.updatedAt.slice(0, 16).replace('T', ' ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`${t.sessions.manualStatusLabel} ${session.id}`}
                    value={session.status}
                    onChange={(e) =>
                      handleStatusChange(session.id, e.target.value)
                    }
                    className="min-h-10 w-full rounded-lg border border-[#F7E5D2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#702900] sm:min-h-9 sm:w-auto"
                  >
                    {Object.values(SESSION_STATUSES).map((st) => (
                      <option key={st} value={st}>
                        {t.sessions.statusLabels?.[st] || st}
                      </option>
                    ))}
                  </select>
                  <Link
                    to={`/operator/new-session/workflow?sessionId=${encodeURIComponent(
                      session.id
                    )}`}
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#D95A00] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#B34700] sm:min-h-9 sm:flex-none"
                  >
                    <span>{t.storage.reopenBtn}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(session.id)}
                    className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 sm:min-h-9"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.storage.deleteBtn}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Status Definitions */}
        <div className="mt-6 border-t border-slate-200 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t.sessions.statusLegendTitle}
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {t.sessions.statusLegend.map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3"
              >
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#166534]" />
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

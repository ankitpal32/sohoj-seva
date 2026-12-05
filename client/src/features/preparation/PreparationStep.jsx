import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileCheck2,
  Printer,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../localization';
import VoiceInputPanel from '../voice/VoiceInputPanel';
import VoicePlaybackControl from '../voice/VoicePlaybackControl';

const STATUS_BADGE_STYLES = {
  ready_for_review: 'border-sky-200 bg-sky-50 text-sky-800',
  incomplete_information: 'border-amber-200 bg-amber-50 text-amber-800',
  requires_manual_review: 'border-amber-200 bg-amber-50 text-amber-800',
  draft_generated: 'border-emerald-200 bg-emerald-50 text-emerald-800',
};

const PROVENANCE_STYLES = {
  operator_input: 'bg-slate-100 text-slate-700',
  ocr_extracted: 'bg-amber-50 text-amber-800',
  operator_reviewed_ocr: 'bg-emerald-50 text-emerald-800',
  operator_edited: 'bg-sky-50 text-sky-800',
  missing: 'bg-red-50 text-red-700',
};

export default function PreparationStep({
  t,
  prepSession,
  onBackToDocs,
}) {
  const {
    docLanguage,
    setDocLanguage,
    activeTab,
    setActiveTab,
    operatorReviewed,
    setOperatorReviewed,
    isStale,
    cleared,
    exportError,
    checklist,
    draft,
    updateDraftField,
    regenerate,
    clearPreviews,
    exportChecklistPdf,
    exportDraftPdf,
    initSnapshotIfNeeded,
  } = prepSession;

  useEffect(() => {
    initSnapshotIfNeeded();
  }, [initSnapshotIfNeeded]);

  const activeDoc = activeTab === 'draft' ? draft : checklist;

  return (
    <div className="space-y-6">
      {/* Controls & Language Bar (hidden on print) */}
      <section className="no-print rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 sm:text-xl">
              {t.title}
            </h3>
            <p className="mt-1 text-sm text-slate-600">{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <span className="text-xs font-medium text-slate-600">
              {t.docLanguageLabel}:
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
              {SUPPORTED_LANGUAGES.map((item) => {
                const active = docLanguage === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setDocLanguage(item.code)}
                    aria-pressed={active}
                    className={`min-h-9 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:min-h-8 ${
                      active
                        ? 'bg-white text-[#14532d] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Stale Banner */}
        {isStale && (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.staleNotice}</span>
            </div>
            <button
              type="button"
              onClick={regenerate}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.regenerateBtn}</span>
            </button>
          </div>
        )}

        {/* Tabs & Status */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <div className="inline-flex max-w-full flex-wrap rounded-lg border border-slate-200 bg-slate-100 p-1">
            {['checklist', 'draft'].map((tabKey) => {
              const active = activeTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`min-h-9 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors sm:min-h-8 ${
                    active
                      ? 'bg-white text-[#14532d] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.tabs[tabKey]}
                </button>
              );
            })}
          </div>

          {activeDoc && (
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${
                STATUS_BADGE_STYLES[activeDoc.status]
              }`}
            >
              {t.statuses[activeDoc.status]}
            </span>
          )}
        </div>
      </section>

      {/* Cleared State */}
      {cleared && (
        <section className="no-print rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <button
            type="button"
            onClick={regenerate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#166534] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532d]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>{t.regenerateBtn}</span>
          </button>
        </section>
      )}

      {/* Checklist Preview */}
      {!cleared && activeTab === 'checklist' && checklist && (
        <section className="print-only-container rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-5">
          <div className="border-b border-slate-200 pb-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-lg font-bold text-[#14532d]">
                {checklist.branding.name}
              </h4>
              <span className="text-xs font-medium text-slate-500">
                {t.checklist.sessionLabel}: {checklist.sessionId} •{' '}
                {t.checklist.dateLabel}: {checklist.generatedDate}
              </span>
            </div>
            <p className="mt-1 text-base font-semibold text-slate-900">
              {checklist.schemeName}
            </p>
            <p className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
              {checklist.branding.disclaimer}
            </p>
          </div>

          <div>
            <h5 className="text-sm font-bold text-slate-900">
              {t.checklist.eligibilityHeading}
            </h5>
            <p className="mt-1 text-sm font-semibold text-[#166534]">
              {checklist.eligibilitySummary.title}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              {checklist.eligibilitySummary.description}
            </p>
          </div>

          <div>
            <h5 className="text-sm font-bold text-slate-900">
              {t.checklist.documentsHeading}
            </h5>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-700 sm:text-sm">
              {checklist.requiredDocuments.map((doc) => (
                <li
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  <span className="min-w-0">{doc.label}</span>
                  <span className="shrink-0 font-semibold text-slate-800">
                    {doc.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {checklist.unresolvedQuestions.length > 0 && (
            <div>
              <h5 className="text-sm font-bold text-slate-900">
                {t.checklist.unresolvedHeading}
              </h5>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
                {checklist.unresolvedQuestions.map((q) => (
                  <li key={q.id}>
                    <span className="font-semibold">{q.label}:</span> {q.answer}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h5 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  {t.checklist.operatorStepsHeading}
                </h5>
                <span className="no-print">
                  <VoicePlaybackControl
                    text={checklist.nextStepsOperator.join(' ')}
                    language={docLanguage}
                  />
                </span>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-600">
                {checklist.nextStepsOperator.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <h5 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                {t.checklist.citizenStepsHeading}
              </h5>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-600">
                {checklist.nextStepsCitizen.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Application Draft Preview */}
      {!cleared && activeTab === 'draft' && draft && (
        <section className="print-only-container rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 space-y-5">
          <div className="border-b border-slate-200 pb-4">
            <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-center text-xs font-bold tracking-wide text-amber-950">
              {draft.branding.draftBanner}
            </div>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-base font-bold text-slate-900">
                {draft.branding.name} — {draft.schemeName}
              </h4>
              <span className="text-xs text-slate-500">
                {t.checklist.sessionLabel}: {draft.sessionId} •{' '}
                {t.checklist.dateLabel}: {draft.generatedDate}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              {draft.branding.disclaimer}
            </p>
          </div>

          <div className="space-y-4">
            {draft.fields.map((field) => (
              <div
                key={field.id}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor={`draft-field-${field.id}`}
                    className="text-xs font-semibold text-slate-900"
                  >
                    {field.label}
                  </label>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      PROVENANCE_STYLES[field.provenance]
                    }`}
                  >
                    {t.draft.provenanceLabels[field.provenance]}
                  </span>
                </div>

                {field.editable ? (
                  <div className="mt-2 space-y-2">
                    <input
                      id={`draft-field-${field.id}`}
                      type="text"
                      value={field.value}
                      onChange={(e) => updateDraftField(field.id, e.target.value)}
                      placeholder={t.draft.inputPlaceholder}
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#166534] focus:outline-none"
                    />
                    <div className="no-print">
                      <VoiceInputPanel
                        compact
                        onConfirmText={(text) => updateDraftField(field.id, text)}
                      />
                    </div>
                  </div>
                ) : (
                  <p
                    className={`mt-1.5 text-sm ${
                      field.isMissing
                        ? 'font-medium text-red-700'
                        : 'text-slate-800'
                    }`}
                  >
                    {field.isMissing ? t.draft.missingValue : field.value}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Operator Review Gate */}
          <div className="no-print rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
            <label className="flex items-start gap-2.5 text-xs font-medium text-slate-800">
              <input
                type="checkbox"
                checked={operatorReviewed}
                onChange={(e) => setOperatorReviewed(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-[#166534]"
              />
              <span>{t.draft.reviewGateLabel}</span>
            </label>
            {!operatorReviewed && (
              <p className="mt-1.5 pl-6 text-[11px] text-slate-600">
                {t.draft.reviewGateHint}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Export Error */}
      {exportError && (
        <div
          role="alert"
          className="no-print flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.exportError}</span>
        </div>
      )}

      {/* Export / Print / Navigation Actions */}
      <section className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onBackToDocs}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.backToDocsBtn}</span>
          </button>

          {!cleared && (
            <button
              type="button"
              onClick={clearPreviews}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.clearBtn}</span>
            </button>
          )}
        </div>

        {!cleared && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.printBtn}</span>
            </button>

            <button
              type="button"
              onClick={exportChecklistPdf}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#D95A00] bg-white px-3.5 py-2 text-xs font-bold text-[#D95A00] hover:bg-[#FDF8F3] sm:min-h-9"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.downloadChecklistPdfBtn}</span>
            </button>

            <button
              type="button"
              onClick={exportDraftPdf}
              disabled={!operatorReviewed}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#D95A00] px-4 py-2 text-xs font-bold text-white hover:bg-[#B34700] disabled:opacity-50"
            >
              {operatorReviewed ? (
                <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{t.downloadDraftPdfBtn}</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

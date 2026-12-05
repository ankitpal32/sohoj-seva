import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ExternalLink,
  RotateCcw,
  FileText,
  ArrowRight,
} from 'lucide-react';
import {
  formatApplicantAnswer,
  getOutcomePresentation,
} from '../../lib/eligibility/resultExplainer';
import VoicePlaybackControl from '../voice/VoicePlaybackControl';

const STATUS_BADGE_STYLES = {
  pass: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  fail: 'border-red-200 bg-red-50 text-red-800',
  missing: 'border-amber-200 bg-amber-50 text-amber-800',
  invalid: 'border-amber-200 bg-amber-50 text-amber-800',
  manual_review: 'border-amber-200 bg-amber-50 text-amber-800',
};

const OUTCOME_CARD_STYLES = {
  success: 'border-emerald-200 bg-emerald-50/70',
  danger: 'border-red-200 bg-red-50/70',
  warning: 'border-amber-200 bg-amber-50/70',
};

function StatusIcon({ status }) {
  if (status === 'pass') {
    return <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-700" aria-hidden="true" />;
  }
  if (status === 'fail') {
    return <XCircle className="h-4.5 w-4.5 shrink-0 text-red-700" aria-hidden="true" />;
  }
  return <HelpCircle className="h-4.5 w-4.5 shrink-0 text-amber-700" aria-hidden="true" />;
}

export default function AssessmentResult({
  schemeConfig,
  result,
  language,
  t,
  onContinueToDocuments,
  onRestart,
}) {
  const lang = language === 'bn' ? 'bn' : 'en';
  const presentation = getOutcomePresentation(result.overallOutcome, lang);
  const reviewOrMissingCount =
    result.summary.missing + result.summary.invalid + result.summary.manualReview;

  return (
    <div className="space-y-6">
      {/* Mandatory Preliminary Notice */}
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-2.5">
          <AlertTriangle
            className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <p className="text-xs font-semibold leading-relaxed text-amber-950 sm:text-sm">
            {t.result.noticeBanner}
          </p>
        </div>
      </section>

      {/* Overall Outcome Card */}
      <section
        className={`rounded-xl border p-5 shadow-xs sm:p-6 ${
          OUTCOME_CARD_STYLES[presentation.tone]
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-lg font-bold text-slate-900 sm:text-xl">
            {presentation.title}
          </h3>
          <VoicePlaybackControl
            text={`${presentation.title}. ${presentation.description}`}
            language={lang}
          />
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
          {presentation.description}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 min-[360px]:grid-cols-3">
          <div className="rounded-lg border border-white/80 bg-white px-3 py-2.5 text-center">
            <p className="text-lg font-bold text-emerald-700">
              {result.summary.passed}
            </p>
            <p className="text-[11px] font-medium text-slate-600">
              {t.result.summaryLabels.passed}
            </p>
          </div>
          <div className="rounded-lg border border-white/80 bg-white px-3 py-2.5 text-center">
            <p className="text-lg font-bold text-red-700">
              {result.summary.failed}
            </p>
            <p className="text-[11px] font-medium text-slate-600">
              {t.result.summaryLabels.failed}
            </p>
          </div>
          <div className="rounded-lg border border-white/80 bg-white px-3 py-2.5 text-center">
            <p className="text-lg font-bold text-amber-700">
              {reviewOrMissingCount}
            </p>
            <p className="text-[11px] font-medium text-slate-600">
              {t.result.summaryLabels.reviewOrMissing}
            </p>
          </div>
        </div>
      </section>

      {/* Condition-by-Condition Breakdown */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <h4 className="text-base font-semibold text-slate-900">
          {t.result.breakdownTitle}
        </h4>

        <div className="mt-4 space-y-4">
          {result.conditionResults.map((item) => {
            const answerText = formatApplicantAnswer(item, lang);
            return (
              <div
                key={item.conditionId}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusIcon status={item.status} />
                    <h5 className="text-sm font-semibold text-slate-900">
                      {item.conditionName[lang]}
                    </h5>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      STATUS_BADGE_STYLES[item.status]
                    }`}
                  >
                    {t.result.statusLabels[item.status]}
                  </span>
                </div>

                <dl className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  <div>
                    <dt className="inline font-semibold text-slate-800">
                      {t.result.answerLabel}:{' '}
                    </dt>
                    <dd className="inline">{answerText}</dd>
                  </div>

                  <div>
                    <dt className="font-semibold text-slate-800">
                      {t.result.explanationLabel}:
                    </dt>
                    <dd className="mt-0.5 text-slate-700">
                      {item.explanation[lang]}
                    </dd>
                    <dd className="mt-0.5 text-xs text-slate-500">
                      {item.explanation[lang === 'bn' ? 'en' : 'bn']}
                    </dd>
                  </div>

                  {item.source && (
                    <div className="pt-1 text-xs text-slate-600">
                      <span className="font-semibold text-slate-700">
                        {t.result.sourceLabel}:{' '}
                      </span>
                      <a
                        href={item.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#166534] hover:underline"
                      >
                        <span>
                          {item.source.label[lang]} ({item.source.ref})
                        </span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </dl>
              </div>
            );
          })}
        </div>
      </section>

      {/* Reference Documents */}
      {Array.isArray(schemeConfig.requiredDocuments) && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2">
            <FileText className="h-4.5 w-4.5 text-[#166534]" aria-hidden="true" />
            <h4 className="text-base font-semibold text-slate-900">
              {t.result.requiredDocsTitle}
            </h4>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {schemeConfig.requiredDocuments.map((doc) => (
              <li key={doc.id} className="flex items-start gap-2.5">
                <span
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#166534]"
                  aria-hidden="true"
                />
                <span>{doc.label[lang]}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <a
              href={schemeConfig.sources.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534] hover:underline"
            >
              <span>{t.result.portalCta}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{t.result.restartBtn}</span>
          </button>

          <Link
            to="/operator"
            className="inline-flex items-center justify-center rounded-lg border border-[#702900] bg-white px-4 py-2.5 text-sm font-semibold text-[#702900] transition-colors hover:bg-[#FDF8F3]"
          >
            {t.result.backToDashboardBtn}
          </Link>
        </div>

        <button
          type="button"
          onClick={onContinueToDocuments}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B34700]"
        >
          <span>{t.result.continueToDocsBtn}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export default function AssessmentIntro({
  schemeConfig,
  language,
  t,
  onStart,
}) {
  const lang = language === 'bn' ? 'bn' : 'en';

  return (
    <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5A000] bg-[#FDF8F3] px-3 py-1 text-xs font-semibold text-[#702900]">
          <Sparkles className="h-3.5 w-3.5 text-[#D95A00]" aria-hidden="true" />
          <span>{t.intro.badge}</span>
        </span>
        <span className="text-xs font-medium text-[#702900]/75">
          {schemeConfig.name[lang]}
        </span>
      </div>

      <h3 className="mt-4 text-lg font-bold text-[#702900] sm:text-xl">
        {t.intro.heading}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[#702900]/80">
        {t.intro.description}
      </p>

      {/* Benefit Summary */}
      <div className="mt-4 rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#702900]/75">
          {t.intro.benefitLabel}
        </p>
        <p className="mt-1 text-sm font-semibold text-[#702900]">
          {schemeConfig.benefitSummary[lang]}
        </p>
      </div>

      {/* Preliminary Notice */}
      <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/80 p-4">
        <div className="flex items-start gap-2.5">
          <AlertTriangle
            className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-amber-950">
              {t.intro.noticeTitle}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-amber-900">
              {t.intro.noticeBody}
            </p>
          </div>
        </div>
      </div>

      {/* Privacy Safeguard */}
      <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
        <div className="flex items-start gap-2.5">
          <ShieldCheck
            className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#166534]"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-slate-700">
            {t.intro.privacyNote}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#F7E5D2] pt-5 sm:flex-row sm:justify-between">
        <Link
          to="/operator/new-session"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#702900] bg-white px-4 py-2.5 text-sm font-semibold text-[#702900] transition-colors hover:bg-[#FDF8F3]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.intro.backBtn}</span>
        </Link>

        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B34700]"
        >
          <span>{t.intro.startBtn}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

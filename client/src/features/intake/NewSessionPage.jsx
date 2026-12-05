import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Languages,
  ClipboardList,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  BookOpenText,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { listSchemeCatalog } from '../../lib/eligibility/schemeLoader';

export default function NewSessionPage() {
  const { language, setLanguage, t } = useLanguage();
  const lang = language === 'bn' ? 'bn' : 'en';
  const catalog = listSchemeCatalog();
  const [selectedSchemeId, setSelectedSchemeId] = useState('annapurna-yojana');
  const selectedScheme =
    catalog.find((item) => item.schemeId === selectedSchemeId) || catalog[0];
  const isRuleBased = selectedScheme?.assessmentMode === 'rule_based';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <h2 className="text-xl font-bold tracking-tight text-[#702900] sm:text-2xl">
          {t.newSession.title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#702900]/80">
          {t.newSession.subtitle}
        </p>
      </section>

      {/* 1. Language Selection */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Languages className="h-4.5 w-4.5 text-[#D95A00]" aria-hidden="true" />
          <h3 className="text-base font-bold text-[#702900]">
            {t.newSession.languageCardTitle}
          </h3>
        </div>
        <p className="mt-1 text-sm text-[#702900]/80">
          {t.newSession.languageCardDesc}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            { code: 'bn', label: t.newSession.langBn },
            { code: 'en', label: t.newSession.langEn },
          ].map((option) => {
            const selected = language === option.code;
            return (
              <button
                key={option.code}
                type="button"
                onClick={() => setLanguage(option.code)}
                aria-pressed={selected}
                className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                  selected
                    ? 'border-[#D95A00] bg-[#F7E5D2] text-[#702900]'
                    : 'border-[#F7E5D2] bg-white text-[#702900] hover:bg-[#FDF8F3]'
                }`}
              >
                <span>{option.label}</span>
                {selected && (
                  <CheckCircle2
                    className="h-4.5 w-4.5 shrink-0 text-[#D95A00]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 1.5 Scheme Selection */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <BookOpenText className="h-4.5 w-4.5 text-[#D95A00]" aria-hidden="true" />
          <h3 className="text-base font-bold text-[#702900]">
            {t.schemes.schemeSelectorLabel}
          </h3>
        </div>
        <p className="mt-1 text-sm text-[#702900]/80">
          {t.schemes.schemeSelectorHelp}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {catalog.map((scheme) => {
            const selected = selectedSchemeId === scheme.schemeId;
            return (
              <button
                key={scheme.schemeId}
                type="button"
                onClick={() => setSelectedSchemeId(scheme.schemeId)}
                aria-pressed={selected}
                className={`flex min-h-14 flex-col justify-between rounded-lg border p-3.5 text-left transition-colors ${
                  selected
                    ? 'border-[#D95A00] bg-[#F7E5D2] text-[#702900]'
                    : 'border-[#F7E5D2] bg-white text-[#702900] hover:bg-[#FDF8F3]'
                }`}
              >
                <span className="text-xs font-bold">{scheme.name[lang]}</span>
                {scheme.statusLabel && (
                  <span className="mt-1.5 text-[11px] font-medium text-[#702900]/75">
                    {scheme.statusLabel[lang]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!isRuleBased && selectedScheme && (
          <div className="mt-4 rounded-lg border border-[#F5A000] bg-[#FDF8F3] p-4 text-xs text-[#702900]">
            <p className="font-bold">{t.schemes.manualReviewOnlyNotice}</p>
            <Link
              to={`/operator/schemes/${selectedScheme.schemeId}`}
              className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#D95A00] px-4 py-2 font-bold text-white hover:bg-[#B34700]"
            >
              <span>{t.schemes.viewDetailsBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </section>

      {/* 2. Operator-Assisted Process Overview */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-4.5 w-4.5 text-[#D95A00]" aria-hidden="true" />
          <h3 className="text-base font-bold text-[#702900]">
            {t.newSession.processCardTitle}
          </h3>
        </div>

        <ol className="mt-4 space-y-3">
          {t.newSession.steps.map((step, index) => (
            <li
              key={step.title}
              className="flex items-start gap-3 rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] p-3.5"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5A000] text-xs font-bold text-[#702900]">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {step.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {step.desc}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. Information Collected & Privacy Safeguards */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <h3 className="text-base font-bold text-[#702900]">
          {t.newSession.collectedCardTitle}
        </h3>
        <ul className="mt-3 space-y-2 text-sm text-[#702900]/90">
          {t.newSession.collectedItems.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D95A00]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 rounded-lg border border-[#F5A000] bg-[#FDF8F3] p-4">
          <div className="flex items-start gap-2.5">
            <ShieldCheck
              className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#D95A00]"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-bold text-[#702900]">
                {t.newSession.privacyBoxTitle}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#702900]/85">
                {t.newSession.privacyBoxDesc}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          {isRuleBased ? (
            <Link
              to="/operator/new-session/workflow"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B34700]"
            >
              <span>{t.newSession.continueBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              to={`/operator/schemes/${selectedScheme.schemeId}`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#702900] bg-white px-5 py-2.5 text-sm font-bold text-[#702900] transition-colors hover:bg-[#FDF8F3]"
            >
              <span>{t.schemes.viewDetailsBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}

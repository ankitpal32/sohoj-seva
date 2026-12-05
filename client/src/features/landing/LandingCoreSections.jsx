import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenText,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileSearch,
  HardDrive,
  Languages,
  Printer,
  ScanText,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { listSchemeCatalog } from '../../lib/eligibility/schemeLoader';

const FEATURE_ICONS = [
  Languages,
  ClipboardCheck,
  ShieldCheck,
  ScanText,
  FileSearch,
  Users,
  FileCheck2,
  Printer,
  HardDrive,
  CheckCircle2,
];

export default function LandingCoreSections({ t }) {
  const { language } = useLanguage();
  const lang = language === 'bn' ? 'bn' : 'en';
  const L = t.landing;
  const catalog = listSchemeCatalog();

  return (
    <>
      {/* Section 3: About Sohoj Seva */}
      <section
        id="about"
        className="scroll-mt-20 border-b border-[#F7E5D2] bg-[#FDF8F3] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-3xl space-y-4">
            <h2 className="text-2xl font-bold text-[#702900] sm:text-3xl">
              {L.about.title}
            </h2>
            <p className="text-base font-semibold text-[#D95A00]">
              {L.about.lead}
            </p>
            {L.about.paragraphs.map((p) => (
              <p
                key={p}
                className="text-sm leading-relaxed text-[#702900]/85 sm:text-base"
              >
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: How It Works (4-Step Workflow) */}
      <section
        id="how-it-works"
        className="scroll-mt-20 border-b border-[#F7E5D2] bg-white py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[#702900] sm:text-3xl">
            {L.howItWorks.title}
          </h2>
          <p className="mt-2 text-sm text-[#702900]/80">
            {L.howItWorks.subtitle}
          </p>

          <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {L.howItWorks.steps.map((step, idx) => (
              <li
                key={step.title}
                className="flex flex-col rounded-xl border border-[#F7E5D2] bg-[#FDF8F3] p-5"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5A000] text-sm font-bold text-[#702900]">
                  {idx + 1}
                </span>
                <h3 className="mt-3 text-sm font-bold text-[#702900]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#702900]/80">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Section 5: Welfare Scheme Directory (3 Schemes) */}
      <section
        id="scheme"
        className="scroll-mt-20 border-b border-[#F7E5D2] bg-[#FDF8F3] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5A000] bg-white px-3 py-1 text-xs font-bold text-[#702900]">
            <BookOpenText className="h-3.5 w-3.5 text-[#D95A00]" aria-hidden="true" />
            <span>{L.scheme.badge}</span>
          </span>

          <h2 className="mt-4 text-2xl font-bold text-[#702900] sm:text-3xl">
            {t.schemes.title}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#702900]/85">
            {t.schemes.subtitle}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {catalog.map((scheme) => {
              const isRuleBased = scheme.assessmentMode === 'rule_based';
              return (
                <article
                  key={scheme.schemeId}
                  className="flex flex-col justify-between rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {scheme.category && (
                        <span className="rounded-full border border-[#F7E5D2] bg-[#FDF8F3] px-2.5 py-0.5 text-[11px] font-bold text-[#702900]">
                          {scheme.category[lang]}
                        </span>
                      )}
                      {scheme.statusLabel && (
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                            isRuleBased
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-[#F5A000] bg-[#FDF8F3] text-[#702900]'
                          }`}
                        >
                          {scheme.statusLabel[lang]}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-lg font-bold text-[#702900]">
                      {scheme.name[lang]}
                    </h3>

                    {scheme.description && (
                      <p className="mt-2 text-xs leading-relaxed text-[#702900]/85">
                        {scheme.description[lang]}
                      </p>
                    )}

                    <div className="mt-4 space-y-2 rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] p-3.5 text-xs">
                      {scheme.beneficiaryCategory && (
                        <p className="text-[#702900]">
                          <span className="font-bold">{t.schemes.detail.beneficiaryLabel}: </span>
                          {scheme.beneficiaryCategory[lang]}
                        </p>
                      )}
                      <p className="font-semibold text-[#D95A00]">
                        {scheme.benefitSummary[lang]}
                      </p>
                      <p className="text-[11px] text-[#702900]/75">
                        {t.schemes.detail.effectiveDateLabel}: {scheme.effectiveDate}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link
                      to={`/schemes/${scheme.schemeId}`}
                      className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#D95A00] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#B34700] sm:min-h-9"
                    >
                      <span>{t.schemes.viewDetailsBtn}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-5 rounded-lg border border-[#F5A000] bg-white px-4 py-3 text-xs font-semibold text-[#702900]">
            {L.scheme.preliminaryNote}
          </div>
        </div>
      </section>

      {/* Section 6: Key Features */}
      <section
        id="features"
        className="scroll-mt-20 border-b border-[#F7E5D2] bg-white py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[#702900] sm:text-3xl">
            {L.features.title}
          </h2>
          <p className="mt-2 text-sm text-[#702900]/80">
            {L.features.subtitle}
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {L.features.items.map((feat, idx) => {
              const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
              return (
                <div
                  key={feat.title}
                  className="rounded-xl border border-[#F7E5D2] bg-white p-5 transition-colors hover:bg-[#FDF8F3]/60"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F7E5D2]">
                      <Icon className="h-4 w-4 text-[#D95A00]" aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-bold text-[#702900]">
                      {feat.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#702900]/80">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

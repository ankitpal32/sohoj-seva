import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpenText,
  ExternalLink,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { listSchemeCatalog } from '../../lib/eligibility/schemeLoader';

export default function SchemesPage() {
  const { language, t } = useLanguage();
  const lang = language === 'bn' ? 'bn' : 'en';
  const catalog = listSchemeCatalog();

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <h2 className="text-xl font-bold tracking-tight text-[#702900] sm:text-2xl">
          {t.schemes.title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#702900]/80">
          {t.schemes.subtitle}
        </p>
      </section>

      {/* Preliminary Information Notice */}
      <section className="rounded-xl border border-[#F5A000] bg-[#FDF8F3] p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-[#D95A00]"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-sm font-bold text-[#702900]">
              {t.schemes.noticeTitle}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-[#702900]/85">
              {t.schemes.noticeDesc}
            </p>
          </div>
        </div>
      </section>

      {/* 3-Scheme Directory */}
      <div className="space-y-5">
        {catalog.map((scheme) => {
          const isRuleBased = scheme.assessmentMode === 'rule_based';
          return (
            <section
              key={scheme.schemeId}
              className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5A000] bg-[#FDF8F3] px-3 py-1 text-xs font-semibold text-[#702900]">
                  <BookOpenText className="h-3.5 w-3.5 text-[#D95A00]" aria-hidden="true" />
                  <span>{scheme.category?.[lang] || t.schemes.featuredBadge}</span>
                </span>
                {scheme.statusLabel && (
                  <span
                    className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${
                      isRuleBased
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-[#F5A000] bg-[#FDF8F3] text-[#702900]'
                    }`}
                  >
                    {scheme.statusLabel[lang]}
                  </span>
                )}
              </div>

              <div className="mt-4">
                <h3 className="text-lg font-bold text-[#702900] sm:text-xl">
                  {scheme.name[lang]}
                </h3>
                {scheme.description && (
                  <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#702900]/85">
                    {scheme.description[lang]}
                  </p>
                )}
                <p className="mt-2 rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] px-3.5 py-2.5 text-xs font-semibold text-[#702900] sm:text-sm">
                  {scheme.benefitSummary[lang]}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  to={`/operator/schemes/${scheme.schemeId}`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#D95A00] px-4 py-2 text-xs font-bold text-white hover:bg-[#B34700] sm:min-h-9"
                >
                  <span>{t.schemes.viewDetailsBtn}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                {isRuleBased && (
                  <Link
                    to="/operator/new-session"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#702900] bg-white px-4 py-2 text-xs font-bold text-[#702900] hover:bg-[#FDF8F3] sm:min-h-9"
                  >
                    <span>{t.schemes.startPreliminaryBtn}</span>
                  </Link>
                )}

                <a
                  href={scheme.sources.infoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-[#D95A00] hover:underline sm:min-h-9"
                >
                  <span>{t.schemes.annapurna.openSourceBtn}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <p className="mt-4 border-t border-[#F7E5D2] pt-3 text-xs text-[#702900]/75">
                v{scheme.version} • {t.schemes.detail.effectiveDateLabel}: {scheme.effectiveDate} •{' '}
                {t.schemes.detail.verifiedOnLabel}: {scheme.verifiedOn} • {scheme.notificationRef}
              </p>
            </section>
          );
        })}
      </div>
    </div>
  );
}

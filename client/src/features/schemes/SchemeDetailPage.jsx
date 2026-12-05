import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { getSchemeConfig } from '../../lib/eligibility/schemeLoader';

export default function SchemeDetailPage() {
  const { schemeId } = useParams();
  const { pathname } = useLocation();
  const { language, t } = useLanguage();
  const lang = language === 'bn' ? 'bn' : 'en';
  const isOperatorContext = pathname.startsWith('/operator');
  const d = t.schemes.detail;

  let scheme = null;
  try {
    scheme = getSchemeConfig(schemeId);
  } catch {
    scheme = null;
  }

  if (!scheme) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="rounded-xl border border-[#F7E5D2] bg-white p-6 text-center">
          <h2 className="text-xl font-bold text-[#702900]">{d.notFoundTitle}</h2>
          <p className="mt-2 text-sm text-[#702900]/80">{d.notFoundDesc}</p>
          <Link
            to={isOperatorContext ? '/operator/schemes' : '/#scheme'}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#D95A00] px-4 py-2 text-xs font-bold text-white hover:bg-[#B34700]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.schemes.backToDirectoryBtn}</span>
          </Link>
        </section>
      </div>
    );
  }

  const isRuleBased = scheme.assessmentMode === 'rule_based';
  const docItems = Array.isArray(scheme.documentRequirements)
    ? scheme.documentRequirements.map((item) => item[lang])
    : (scheme.requiredDocuments || []).map((doc) => doc.label[lang]);

  const eligibilityItems = Array.isArray(scheme.eligibilityNotes)
    ? scheme.eligibilityNotes.map((item) => item[lang])
    : (scheme.conditions || []).map((cond) => cond.question[lang]);

  const procedureItems = Array.isArray(scheme.applicationProcedure)
    ? scheme.applicationProcedure.map((item) => item[lang])
    : [];

  const manualReviewItems = Array.isArray(scheme.uncertainOrManualReview)
    ? scheme.uncertainOrManualReview.map((item) => item[lang])
    : [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to={isOperatorContext ? '/operator/schemes' : '/'}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#F7E5D2] bg-white px-3.5 py-2 text-xs font-semibold text-[#702900] hover:bg-[#FDF8F3] sm:min-h-9"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.schemes.backToDirectoryBtn}</span>
        </Link>
      </div>

      {/* Preliminary Information Disclaimer */}
      <section className="rounded-xl border border-[#F5A000] bg-[#FDF8F3] p-4 sm:p-5">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D95A00]" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-[#702900]">{t.schemes.noticeTitle}</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#702900]/85 sm:text-sm">
              {t.schemes.noticeDesc}
            </p>
          </div>
        </div>
      </section>

      {/* Scheme Header */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {scheme.category && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5A000] bg-[#FDF8F3] px-3 py-1 text-xs font-bold text-[#702900]">
              <BookOpenText className="h-3.5 w-3.5 text-[#D95A00]" aria-hidden="true" />
              <span>{scheme.category[lang]}</span>
            </span>
          )}
          {scheme.statusLabel && (
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                isRuleBased
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-[#F5A000] bg-[#FDF8F3] text-[#702900]'
              }`}
            >
              {scheme.statusLabel[lang]}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold text-[#702900] sm:text-3xl">
          {scheme.name[lang]}
        </h1>

        {scheme.description && (
          <p className="mt-2 text-sm leading-relaxed text-[#702900]/85 sm:text-base">
            {scheme.description[lang]}
          </p>
        )}

        <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-[#F7E5D2] pt-4 text-xs sm:grid-cols-2">
          {scheme.department && (
            <div className="rounded-lg bg-[#FDF8F3] p-3">
              <dt className="font-bold text-[#702900]/75 uppercase">{d.departmentLabel}</dt>
              <dd className="mt-1 font-semibold text-[#702900]">{scheme.department[lang]}</dd>
            </div>
          )}
          {scheme.beneficiaryCategory && (
            <div className="rounded-lg bg-[#FDF8F3] p-3">
              <dt className="font-bold text-[#702900]/75 uppercase">{d.beneficiaryLabel}</dt>
              <dd className="mt-1 font-semibold text-[#702900]">{scheme.beneficiaryCategory[lang]}</dd>
            </div>
          )}
          <div className="rounded-lg bg-[#FDF8F3] p-3">
            <dt className="flex items-center gap-1 font-bold text-[#702900]/75 uppercase">
              <Calendar className="h-3.5 w-3.5 text-[#D95A00]" aria-hidden="true" />
              <span>{d.effectiveDateLabel}</span>
            </dt>
            <dd className="mt-1 font-semibold text-[#702900]">{scheme.effectiveDate}</dd>
          </div>
          <div className="rounded-lg bg-[#FDF8F3] p-3">
            <dt className="font-bold text-[#702900]/75 uppercase">
              {d.verifiedOnLabel} / {d.notificationLabel}
            </dt>
            <dd className="mt-1 font-semibold text-[#702900]">
              {scheme.verifiedOn} • {scheme.notificationRef}
            </dd>
          </div>
        </dl>
      </section>

      {/* Benefit Details & Components */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <h2 className="text-lg font-bold text-[#702900]">{d.benefitSectionTitle}</h2>
        <p className="mt-2 rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] p-4 text-sm font-semibold leading-relaxed text-[#702900]">
          {scheme.benefitSummary[lang]}
        </p>

        {Array.isArray(scheme.components) && scheme.components.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {scheme.components.map((comp) => (
              <div
                key={comp.id}
                className="rounded-xl border border-[#F7E5D2] bg-[#FDF8F3]/60 p-4"
              >
                <h3 className="text-sm font-bold text-[#D95A00]">{comp.title[lang]}</h3>
                <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#702900] sm:text-sm">
                  {comp.benefit[lang]}
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-[#702900]/85">
                  {comp.conditions.map((c) => (
                    <li key={c[lang]} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D95A00]" aria-hidden="true" />
                      <span>{c[lang]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Eligibility & Conditions */}
      {eligibilityItems.length > 0 && (
        <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
          <h2 className="text-lg font-bold text-[#702900]">{d.eligibilitySectionTitle}</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-[#702900]/90">
            {eligibilityItems.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F5A000]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Manual Review / Uncertain Conditions */}
      {manualReviewItems.length > 0 && (
        <section className="rounded-xl border border-[#F5A000] bg-[#FDF8F3] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#702900]">{d.manualReviewSectionTitle}</h2>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#702900]/90 sm:text-sm">
            {manualReviewItems.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D95A00]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Document Requirements */}
      {docItems.length > 0 && (
        <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#702900]">{d.documentsSectionTitle}</h2>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-[#702900]/90">
            {docItems.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-lg border border-[#F7E5D2] bg-[#FDF8F3]/60 px-3.5 py-2.5"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D95A00]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Application & Verification Process */}
      {procedureItems.length > 0 && (
        <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
          <h2 className="text-lg font-bold text-[#702900]">{d.procedureSectionTitle}</h2>
          <ol className="mt-3 space-y-2.5">
            {procedureItems.map((step, idx) => (
              <li
                key={step}
                className="flex items-start gap-3 rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] p-3.5 text-sm text-[#702900]"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5A000] text-xs font-bold text-[#702900]">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Official Sources & Action */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <h2 className="text-lg font-bold text-[#702900]">{d.sourcesSectionTitle}</h2>
        <p className="mt-2 text-xs leading-relaxed text-[#702900]/80 sm:text-sm">
          {scheme.sources.notes[lang]}
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={scheme.sources.infoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#702900] bg-white px-4 py-2 text-xs font-bold text-[#702900] hover:bg-[#FDF8F3] sm:min-h-9"
          >
            <span>{t.schemes.annapurna.openSourceBtn}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          {scheme.sources.portalUrl && scheme.sources.portalUrl !== scheme.sources.infoUrl && (
            <a
              href={scheme.sources.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#702900] bg-white px-4 py-2 text-xs font-bold text-[#702900] hover:bg-[#FDF8F3] sm:min-h-9"
            >
              <span>{t.schemes.annapurna.openPortalBtn}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        <div className="mt-5 border-t border-[#F7E5D2] pt-4">
          {isRuleBased ? (
            <Link
              to="/operator/new-session"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#B34700] sm:min-h-10 sm:w-auto"
            >
              <span>{t.schemes.startPreliminaryBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <div className="rounded-lg border border-[#F5A000] bg-[#FDF8F3] px-4 py-3 text-xs font-semibold text-[#702900]">
              {t.schemes.manualReviewOnlyNotice}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

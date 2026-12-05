import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenText,
  CheckSquare,
  ExternalLink,
  HelpCircle,
  MapPin,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { getSchemeConfig } from '../../lib/eligibility/schemeLoader';

/**
 * Public Citizen Preparation Guide.
 * Strictly read-only against static scheme config; never accesses IndexedDB sessions,
 * operator records, uploaded documents, or internal analytics.
 */
export default function CitizenGuidePage() {
  const { language, t } = useLanguage();
  const lang = language === 'bn' ? 'bn' : 'en';
  const c = t.citizen;

  const schemeConfig = useMemo(() => getSchemeConfig('annapurna-yojana'), []);
  const [checkedDocs, setCheckedDocs] = useState({});

  const toggleDoc = (id) => {
    setCheckedDocs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Intro Hero */}
      <section className="rounded-xl border border-[#F7E5D2] bg-[#FDF8F3] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border border-[#F5A000] bg-white px-3 py-0.5 text-xs font-semibold text-[#702900]">
            {c.badge}
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#702900] bg-white px-3.5 py-2 text-xs font-semibold text-[#702900] hover:bg-[#F7E5D2] sm:min-h-9"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{c.printGuideBtn}</span>
          </button>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-[#702900] sm:text-3xl">
          {c.heroTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#702900]/85">
          {c.heroDesc}
        </p>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#F7E5D2] bg-white px-3.5 py-2.5 text-xs text-[#702900]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D95A00]" aria-hidden="true" />
          <span>{c.privacyBoundaryNote}</span>
        </div>
      </section>

      {/* 1. Understanding Annapurna Yojana */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <BookOpenText className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#702900]">
            {c.schemeSectionTitle}
          </h2>
        </div>
        <p className="mt-2 text-base font-semibold text-[#D95A00]">
          {schemeConfig.name[lang]}
        </p>
        <p className="mt-1 text-sm text-[#702900]/85">
          {schemeConfig.benefitSummary[lang]}
        </p>
        <p className="mt-2 text-xs text-[#702900]/75">
          {schemeConfig.department[lang]}
        </p>
        <div className="no-print mt-4 flex flex-wrap gap-2 border-t border-[#F7E5D2] pt-3">
          {['annapurna-yojana', 'mksn', 'bharosha'].map((id) => (
            <Link
              key={id}
              to={`/schemes/${id}`}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] px-3 py-1.5 text-xs font-semibold text-[#702900] hover:bg-[#F7E5D2]"
            >
              <span>{getSchemeConfig(id).name[lang]}</span>
              <ArrowRight className="h-3 w-3 text-[#D95A00]" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      {/* 2. Who May Be Eligible */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <h2 className="text-lg font-bold text-[#702900]">{c.eligibilityTitle}</h2>
        <ul className="mt-3 space-y-2 text-sm text-[#702900]/90">
          {c.eligibilityPoints.map((pt) => (
            <li key={pt} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F5A000]" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-lg border border-[#F5A000] bg-[#FDF8F3] px-3.5 py-2.5 text-xs font-semibold text-[#702900]">
          {c.eligibilityDisclaimer}
        </p>
        <div className="mt-4">
          <Link
            to="/operator/new-session"
            className="no-print inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#B34700] sm:min-h-9 sm:w-auto"
          >
            <span>{c.checkEligibilityBtn}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 3. Documents Checklist */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <CheckSquare className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#702900]">{c.docsTitle}</h2>
        </div>
        <p className="mt-1 text-xs text-[#702900]/80">{c.docsHelper}</p>

        <ul className="mt-4 space-y-2.5">
          {schemeConfig.requiredDocuments.map((doc) => {
            const checked = Boolean(checkedDocs[doc.id]);
            return (
              <li key={doc.id}>
                <label
                  className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border p-3.5 text-sm transition-colors ${
                    checked
                      ? 'border-[#D95A00] bg-[#FDF8F3] font-semibold'
                      : 'border-[#F7E5D2] bg-white hover:bg-[#FDF8F3]/60'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleDoc(doc.id)}
                    className="h-5 w-5 shrink-0 rounded border-[#702900] accent-[#D95A00]"
                  />
                  <span>{doc.label[lang]}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 4. Process Steps */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <h2 className="text-lg font-bold text-[#702900]">{c.processTitle}</h2>
        <ol className="mt-4 space-y-3">
          {c.processSteps.map((step, idx) => (
            <li
              key={step}
              className="flex items-start gap-3 rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] p-3.5"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5A000] text-xs font-bold text-[#702900]">
                {idx + 1}
              </span>
              <span className="text-sm text-[#702900]">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. FAQs */}
      <section className="rounded-xl border border-[#F7E5D2] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#702900]">{c.faqTitle}</h2>
        </div>
        <div className="mt-4 space-y-3">
          {c.faqs.map((item) => (
            <div
              key={item.q}
              className="rounded-lg border border-[#F7E5D2] bg-[#FDF8F3]/70 p-4"
            >
              <h3 className="text-sm font-bold text-[#702900]">{item.q}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#702900]/85">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Where to Receive Assistance */}
      <section className="rounded-xl border border-[#F7E5D2] bg-[#FDF8F3] p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#702900]">{c.whereTitle}</h2>
        </div>
        <p className="mt-2 text-sm text-[#702900]/85">{c.whereDesc}</p>
        <a
          href={schemeConfig.sources.portalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#D95A00] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#B34700]"
        >
          <span>{c.officialPortalBtn}</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';

export default function LandingTrustAndFaq({ t, onNavigateSection }) {
  const L = t.landing;
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const currentYear = new Date().getFullYear();

  return (
    <>
      {/* Section 7: Different Experiences */}
      <section
        id="experiences"
        className="scroll-mt-20 border-b border-[#F7E5D2] bg-[#FDF8F3] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[#702900] sm:text-3xl">
            {L.experiences.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#702900]/80">
            {L.experiences.subtitle}
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* For Citizens */}
            <div
              id="for-citizens"
              className="scroll-mt-24 flex flex-col justify-between rounded-xl border border-[#F7E5D2] bg-white p-6"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F7E5D2]">
                  <Users className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#702900]">
                  {L.experiences.citizen.title}
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-[#702900]/85">
                  {L.experiences.citizen.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F5A000]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/citizen"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg border border-[#702900] bg-white px-4 py-2.5 text-xs font-bold text-[#702900] hover:bg-[#FDF8F3]"
              >
                <span>{L.experiences.citizen.cta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {/* For Operators */}
            <div
              id="for-operators"
              className="scroll-mt-24 flex flex-col justify-between rounded-xl border-2 border-[#D95A00] bg-white p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F7E5D2]">
                    <UserCheck className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
                  </div>
                  <span className="rounded-full border border-[#F5A000] bg-[#FDF8F3] px-2.5 py-0.5 text-[11px] font-bold text-[#702900]">
                    {L.experiences.operator.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#702900]">
                  {L.experiences.operator.title}
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-[#702900]/85">
                  {L.experiences.operator.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D95A00]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/operator"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#B34700]"
              >
                <span>{L.experiences.operator.cta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {/* For Panchayat Supervisors */}
            <div className="flex flex-col justify-between rounded-xl border border-[#F7E5D2] bg-white p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F7E5D2]">
                    <BarChart3 className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
                  </div>
                  <span className="rounded-full border border-[#F7E5D2] bg-[#FDF8F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#702900]">
                    {L.experiences.supervisor.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#702900]">
                  {L.experiences.supervisor.title}
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-[#702900]/85">
                  {L.experiences.supervisor.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F5A000]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/supervisor"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg border border-[#702900] bg-white px-4 py-2.5 text-xs font-bold text-[#702900] hover:bg-[#FDF8F3]"
              >
                <span>{L.experiences.supervisor.cta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Why Sohoj Seva */}
      <section className="border-b border-[#F7E5D2] bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[#702900] sm:text-3xl">
            {L.why.title}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {L.why.items.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[#F7E5D2] bg-[#FDF8F3] p-5"
              >
                <h3 className="text-sm font-bold text-[#702900]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#702900]/80">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 9: Privacy and Transparency */}
      <section
        id="privacy"
        className="scroll-mt-20 border-b border-[#F7E5D2] bg-[#FDF8F3] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-xl border border-[#F5A000] bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-6 w-6 text-[#D95A00]" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#702900] sm:text-2xl">
                {L.privacy.title}
              </h2>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-[#702900]/90">
              {L.privacy.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D95A00]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5">
              <Link
                to="/operator/schemes"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D95A00] hover:underline"
              >
                <span>{L.privacy.schemeLinkLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: FAQ Accordion */}
      <section
        id="faq"
        className="scroll-mt-20 border-b border-[#F7E5D2] bg-white py-12 sm:py-16"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[#702900] sm:text-3xl">
            {L.faq.title}
          </h2>
          <div className="mt-6 space-y-3">
            {L.faq.items.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-[#F7E5D2] bg-[#FDF8F3]/60"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-bold text-[#702900]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#D95A00] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#F7E5D2] bg-white px-5 py-4 text-xs leading-relaxed text-[#702900]/85 sm:text-sm">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 11: Final CTA */}
      <section className="bg-[#F7E5D2] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-[#702900] sm:text-3xl">
            {L.finalCta.title}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#702900]/85">
            {L.finalCta.desc}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/operator/new-session"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-6 py-3 text-sm font-bold text-white hover:bg-[#B34700]"
            >
              <span>{L.finalCta.primaryCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/citizen"
              className="inline-flex items-center justify-center rounded-lg border-2 border-[#702900] bg-white px-6 py-3 text-sm font-bold text-[#702900] hover:bg-[#FDF8F3]"
            >
              {L.finalCta.secondaryCta}
            </Link>
          </div>
        </div>
      </section>

      {/* Section 12: Footer */}
      <footer className="bg-[#702900] py-10 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <p className="text-base font-bold">
                {t.brand.name} ({t.brand.localName})
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#F7E5D2]">
                {L.footer.desc}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold tracking-wide text-[#F5A000] uppercase">
                {L.footer.quickLinksTitle}
              </p>
              <ul className="mt-2.5 space-y-1.5 text-xs text-[#F7E5D2]">
                {[
                  { id: 'about', label: L.nav.about },
                  { id: 'how-it-works', label: L.nav.howItWorks },
                  { id: 'scheme', label: L.nav.scheme },
                  { id: 'features', label: L.nav.features },
                  { id: 'faq', label: L.nav.faq },
                  { id: 'privacy', label: L.privacy.title },
                ].map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateSection(item.id);
                      }}
                      className="inline-flex min-h-8 items-center hover:text-white hover:underline"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold tracking-wide text-[#F5A000] uppercase">
                {L.footer.experiencesTitle}
              </p>
              <ul className="mt-2.5 space-y-1.5 text-xs text-[#F7E5D2]">
                <li>
                  <Link to="/citizen" className="hover:text-white hover:underline">
                    {L.experiences.citizen.title}
                  </Link>
                </li>
                <li>
                  <Link to="/operator" className="hover:text-white hover:underline">
                    {L.experiences.operator.title}
                  </Link>
                </li>
                <li>
                  <Link to="/supervisor" className="hover:text-white hover:underline">
                    {L.experiences.supervisor.title}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-[#F7E5D2]/20 pt-6 text-xs text-[#F7E5D2]/90">
            <p className="font-semibold">{L.footer.legalStatement}</p>
            <p className="mt-1 text-[#F7E5D2]/75">
              © {currentYear} {L.footer.copyrightPrefix}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}

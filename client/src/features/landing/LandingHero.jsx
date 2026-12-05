import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardCheck } from 'lucide-react';

export default function LandingHero({ t, onNavigateSection }) {
  const h = t.landing.hero;

  return (
    <section
      id="home"
      className="scroll-mt-20 border-b border-[#F7E5D2] bg-white py-12 sm:py-16"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <span className="inline-flex items-center rounded-full border border-[#F5A000] bg-[#FDF8F3] px-3 py-1 text-[11px] font-bold tracking-wider text-[#702900] uppercase">
            {h.badge}
          </span>

          <h1 className="text-3xl font-bold tracking-tight text-[#702900] sm:text-4xl lg:text-5xl">
            {h.title}
          </h1>

          <p className="text-xl font-bold text-[#D95A00] sm:text-2xl">
            {h.bengaliHeading}
          </p>

          <p className="max-w-2xl text-base leading-relaxed text-[#702900]/85">
            {h.subtitle}
          </p>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Link
              to="/operator/new-session"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D95A00] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#B34700]"
            >
              <span>{h.primaryCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#how-it-works"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('how-it-works');
              }}
              className="inline-flex items-center justify-center rounded-lg border-2 border-[#702900] bg-white px-5 py-3 text-sm font-bold text-[#702900] transition-colors hover:bg-[#F7E5D2]/60"
            >
              {h.secondaryCta}
            </a>
          </div>
        </div>

        {/* Clean Product UI Preview Card */}
        <div className="rounded-xl border border-[#F7E5D2] bg-[#FDF8F3] p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#F7E5D2] pb-3">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-[#D95A00]" aria-hidden="true" />
              <span className="text-sm font-bold text-[#702900]">
                {h.previewTitle}
              </span>
            </div>
            <span className="rounded-full border border-[#F5A000] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#702900]">
              {h.previewStatus}
            </span>
          </div>

          <ul className="mt-4 space-y-2.5">
            {h.previewItems.map((item) => (
              <li
                key={item.label}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#F7E5D2] bg-white px-3.5 py-3"
              >
                <span className="min-w-0 text-xs font-semibold text-[#702900]">
                  {item.label}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F7E5D2] px-2.5 py-0.5 text-[11px] font-semibold text-[#702900]">
                  <CheckCircle2 className="h-3 w-3 text-[#D95A00]" aria-hidden="true" />
                  <span>{item.status}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

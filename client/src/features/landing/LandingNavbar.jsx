import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../localization';
import BrandMark from '../../components/common/BrandMark';
import { LANDING_NAV_ITEMS } from './landingNavItems';

export default function LandingNavbar({
  activeSection,
  onNavigateSection,
  language,
  setLanguage,
  t,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const L = t.landing;

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleLinkClick = (e, id) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#F7E5D2] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
        <a
          href="#home"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="min-w-0 shrink focus:outline-2 focus:outline-[#D95A00]"
          aria-label="Sohoj Seva Home"
        >
          <BrandMark subtitle={t.brand.tagline} />
        </a>

        <nav
          className="hidden items-center gap-4 xl:flex"
          aria-label="Primary landing navigation"
        >
          {LANDING_NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleLinkClick(e, item.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`border-b-2 py-1 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-[#D95A00] text-[#D95A00]'
                    : 'border-transparent text-[#702900]/80 hover:text-[#D95A00]'
                }`}
              >
                {L.nav[item.key]}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div
            className="inline-flex rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] p-0.5"
            role="group"
            aria-label={t.header.languageLabel}
          >
            {SUPPORTED_LANGUAGES.map((item) => {
              const active = language === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLanguage(item.code)}
                  aria-pressed={active}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#D95A00] text-white'
                      : 'text-[#702900] hover:bg-[#F7E5D2]/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <Link
            to="/operator/new-session"
            className="hidden rounded-lg bg-[#D95A00] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#B34700] sm:inline-flex"
          >
            {L.nav.getStarted}
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#F7E5D2] text-[#702900] xl:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-[#F7E5D2] bg-[#FDF8F3] px-4 py-3 xl:hidden"
          aria-label="Mobile landing navigation"
        >
          <div className="flex flex-col gap-1.5">
            {LANDING_NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleLinkClick(e, item.id)}
                  className={`flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold ${
                    isActive
                      ? 'bg-[#F7E5D2] text-[#D95A00]'
                      : 'text-[#702900] hover:bg-[#F7E5D2]/60'
                  }`}
                >
                  {L.nav[item.key]}
                </a>
              );
            })}
            <Link
              to="/operator/new-session"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#D95A00] px-4 py-2.5 text-sm font-bold text-white"
            >
              {L.nav.getStarted}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

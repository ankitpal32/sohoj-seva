import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { LANDING_NAV_ITEMS } from './landingNavItems';
import LandingNavbar from './LandingNavbar';
import LandingHero from './LandingHero';
import LandingCoreSections from './LandingCoreSections';
import LandingTrustAndFaq from './LandingTrustAndFaq';

function scrollToSectionById(sectionId) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (sectionId === 'home') {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
    return;
  }

  const el = document.getElementById(sectionId);
  if (!el) return;

  el.scrollIntoView({
    behavior: prefersReduced ? 'auto' : 'smooth',
    block: 'start',
  });
}

export default function LandingPage() {
  const { language, setLanguage, t } = useLanguage();
  const [activeSection, setActiveSection] = useState('home');

  const navigateToSection = useCallback((sectionId) => {
    setActiveSection(sectionId);
    if (typeof window !== 'undefined') {
      const targetHash = `#${sectionId}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
    }
    scrollToSectionById(sectionId);
  }, []);

  // Handle initial hash on direct load / refresh and browser back/forward
  useEffect(() => {
    const syncFromHash = () => {
      const rawHash = window.location.hash.replace(/^#/, '');
      if (rawHash) {
        setActiveSection(rawHash);
        scrollToSectionById(rawHash);
      }
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  // Scroll-spy for active navigation highlighting
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const sectionIds = LANDING_NAV_ITEMS.map((item) => item.id);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: 0 }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#702900]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#D95A00] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        {t.header.skipToContent}
      </a>
      <LandingNavbar
        activeSection={activeSection}
        onNavigateSection={navigateToSection}
        language={language}
        setLanguage={setLanguage}
        t={t}
      />
      <main id="main-content" tabIndex={-1}>
        <LandingHero t={t} onNavigateSection={navigateToSection} />
        <LandingCoreSections t={t} />
        <LandingTrustAndFaq t={t} onNavigateSection={navigateToSection} />
      </main>
    </div>
  );
}

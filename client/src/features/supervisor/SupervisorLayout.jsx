import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { SUPPORTED_LANGUAGES } from '../../localization';
import BrandMark from '../../components/common/BrandMark';
import StatusBadge from '../../components/common/StatusBadge';
import DisclaimerBanner from '../../components/common/DisclaimerBanner';

export default function SupervisorLayout() {
  const { language, setLanguage, t } = useLanguage();
  const isOnline = useOnlineStatus();

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#702900]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#D95A00] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        {t.header.skipToContent}
      </a>
      <header className="sticky top-0 z-20 border-b border-[#F7E5D2] bg-white">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg border border-[#F7E5D2] px-2.5 py-2 text-xs font-semibold text-[#702900] hover:bg-[#F7E5D2]/60 sm:min-h-9"
              aria-label={t.supervisor.backToLanding}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.supervisor.backToLanding}</span>
            </Link>
            <BrandMark compact subtitle={t.supervisor.badge} />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <StatusBadge isOnline={isOnline} compact />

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
                    className={`min-h-9 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:min-h-8 ${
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
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>

      <DisclaimerBanner />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { SUPPORTED_LANGUAGES } from '../../localization';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { registerServiceWorker } from '../../lib/registerSW';
import BrandMark from '../common/BrandMark';
import StatusBadge from '../common/StatusBadge';
import DisclaimerBanner from '../common/DisclaimerBanner';
import Sidebar from '../navigation/Sidebar';
import BottomNav from '../navigation/BottomNav';

function getPageTitleKey(pathname) {
  if (pathname.startsWith('/operator/new-session')) return 'newSession';
  if (pathname.startsWith('/operator/sessions')) return 'sessions';
  if (pathname.startsWith('/operator/schemes')) return 'schemes';
  if (pathname.startsWith('/operator/insights')) return 'insights';
  return 'dashboard';
}

export default function AppLayout() {
  const { language, setLanguage, t } = useLanguage();
  const isOnline = useOnlineStatus();
  const { pathname } = useLocation();
  const pageTitle = t.nav[getPageTitleKey(pathname)];
  const [updateHandler, setUpdateHandler] = useState(null);

  useEffect(() => {
    registerServiceWorker({
      onNeedRefresh: (triggerUpdate) => {
        setUpdateHandler(() => triggerUpdate);
      },
    });
  }, []);

  return (
    <div className="flex min-h-screen bg-white text-[#702900]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#D95A00] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        {t.header.skipToContent}
      </a>
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-2 border-b border-[#F7E5D2] bg-white px-3 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="min-w-0 md:hidden">
              <BrandMark compact />
            </div>
            <div className="hidden md:block">
              <h1 className="text-base font-bold text-[#702900]">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <StatusBadge isOnline={isOnline} compact />

            <div
              className="inline-flex items-center rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] p-0.5"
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
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 bg-[#FDF8F3]/40 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            {updateHandler && (
              <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#F5A000] bg-[#F7E5D2] px-4 py-2.5 text-xs text-[#702900]">
                <span className="font-semibold">{t.storage.pwaUpdateTitle}</span>
                <button
                  type="button"
                  onClick={() => updateHandler()}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#D95A00] px-3 py-1 font-bold text-white hover:bg-[#B34700]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.storage.pwaUpdateBtn}</span>
                </button>
              </div>
            )}
            <Outlet />
          </div>
        </main>

        <DisclaimerBanner />
      </div>

      <BottomNav />
    </div>
  );
}

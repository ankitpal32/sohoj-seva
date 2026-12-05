import { useLanguage } from '../../hooks/useLanguage';

export default function BrandMark({ compact = false, subtitle }) {
  const { t } = useLanguage();

  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D95A00] text-white"
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
          <rect
            x="6"
            y="5"
            width="20"
            height="22"
            rx="3"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M11 11.5H21"
            stroke="#F5A000"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M11 16.5H21"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M11 21.5H16.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="min-w-0">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="truncate text-sm font-bold tracking-tight text-[#702900] sm:text-base">
            {t.brand.name}
          </span>
          <span className="shrink-0 text-xs font-semibold text-[#D95A00] sm:text-sm">
            {t.brand.localName}
          </span>
        </div>
        {!compact && (
          <p className="hidden truncate text-[11px] font-medium text-[#702900]/75 sm:block">
            {subtitle || t.brand.operatorBadge}
          </p>
        )}
      </div>
    </div>
  );
}

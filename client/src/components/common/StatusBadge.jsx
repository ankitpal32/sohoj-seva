import { Wifi, WifiOff } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

export default function StatusBadge({ isOnline, compact = false }) {
  const { t } = useLanguage();

  if (isOnline) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-full border border-[#F7E5D2] bg-[#FDF8F3] px-2.5 py-1 text-xs font-semibold text-[#702900]"
        title={t.status.online}
      >
        <Wifi className="h-3.5 w-3.5 shrink-0 text-[#D95A00]" aria-hidden="true" />
        <span className={compact ? 'hidden sm:inline' : ''}>{t.status.online}</span>
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-[#F5A000] bg-[#F7E5D2] px-2.5 py-1 text-xs font-semibold text-[#702900]"
      title={t.status.offline}
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#702900]" aria-hidden="true" />
      <span className={compact ? 'hidden sm:inline' : ''}>{t.status.offline}</span>
    </span>
  );
}

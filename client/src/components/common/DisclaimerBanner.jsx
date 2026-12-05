import { Info } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';

export default function DisclaimerBanner() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-[#F7E5D2] bg-white px-4 py-3 text-xs text-[#702900]/80 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 font-semibold text-[#702900]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#D95A00]" aria-hidden="true" />
          <span>{t.disclaimer.banner}</span>
        </div>
        <span className="text-[#702900]/70">{t.brand.tagline}</span>
      </div>
    </footer>
  );
}

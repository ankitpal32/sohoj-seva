import { NavLink } from 'react-router-dom';
import { useLanguage } from '../../hooks/useLanguage';
import { NAV_ITEMS } from './navItems';

export default function BottomNav() {
  const { t } = useLanguage();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#F7E5D2] bg-white/95 backdrop-blur-xs md:hidden"
      aria-label="Mobile navigation"
    >
      <div className="grid grid-cols-5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.key}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'border-t-2 border-[#D95A00] bg-[#FDF8F3] text-[#D95A00]'
                    : 'text-[#702900]/70 hover:text-[#702900]'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span className="max-w-full truncate leading-tight">
                {t.nav[item.key]}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

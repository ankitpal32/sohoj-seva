import { Link, NavLink } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import BrandMark from '../common/BrandMark';
import { NAV_ITEMS } from './navItems';

export default function Sidebar() {
  const { t } = useLanguage();

  return (
    <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:border-r md:border-[#F7E5D2] md:bg-white">
      <div className="flex h-16 items-center border-b border-[#F7E5D2] px-5">
        <Link to="/" className="min-w-0">
          <BrandMark />
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.key}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'border-l-4 border-[#D95A00] bg-[#F7E5D2] text-[#702900]'
                    : 'text-[#702900]/80 hover:bg-[#FDF8F3] hover:text-[#702900]'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.nav[item.key]}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#F7E5D2] p-4 space-y-3">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] px-3 py-2 text-xs font-semibold text-[#702900] hover:bg-[#F7E5D2]"
        >
          <Home className="h-3.5 w-3.5 text-[#D95A00]" aria-hidden="true" />
          <span>{t.landing.nav.home}</span>
        </Link>
        <div className="rounded-lg border border-[#F7E5D2] bg-[#FDF8F3] p-3 text-xs leading-relaxed text-[#702900]/80">
          {t.disclaimer.banner}
        </div>
      </div>
    </aside>
  );
}

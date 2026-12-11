import React from 'react';
import { Menu, Bell, ShieldCheck } from 'lucide-react';
import { NavSection } from '../../types/banking';

interface TopHeaderProps {
  activeSection: NavSection;
  flaggedCount: number;
  onOpenMobileMenu: () => void;
  onNavigate: (section: NavSection) => void;
}

const pageTitles: Record<NavSection, string> = {
  overview: 'Account Overview',
  transactions: 'Transaction History',
  cards: 'Card Controls',
  disputes: 'Dispute Centre',
  insights: 'Spending Insights',
  security: 'Security Centre',
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeSection,
  flaggedCount,
  onOpenMobileMenu,
  onNavigate,
}) => {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div>
          <h1 className="text-lg font-bold text-bmo-navy">
            {pageTitles[activeSection]}
          </h1>
          <p className="hidden text-xs text-slate-500 sm:block">
            Digital Banking Security Dashboard
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => onNavigate('security')}
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          aria-label="View security alerts"
        >
          <Bell size={20} />
          {flaggedCount > 0 && (
            <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
          )}
        </button>

        <div className="hidden items-center gap-2 border-l border-slate-200 pl-4 sm:flex">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-bmo-lightBlue text-bmo-blue">
            <ShieldCheck size={19} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-800">Demo Customer</p>
            <p className="text-[11px] text-slate-500">Protected session</p>
          </div>
        </div>
      </div>
    </header>
  );
};
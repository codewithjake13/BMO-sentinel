import React from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  CreditCard,
  FileText,
  ChartNoAxesCombined,
  ShieldCheck,
  X,
  AlertTriangle,
  Lock,
} from 'lucide-react';
import { NavSection } from '../../types/banking';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  flaggedCount: number;
  isCardLocked: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const navigation: {
  id: NavSection;
  label: string;
  icon: React.ElementType;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'cards', label: 'Card Controls', icon: CreditCard },
  { id: 'disputes', label: 'Disputes', icon: FileText },
  { id: 'insights', label: 'Spending Insights', icon: ChartNoAxesCombined },
  { id: 'security', label: 'Security Centre', icon: ShieldCheck },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  flaggedCount,
  isCardLocked,
  mobileOpen,
  onCloseMobile,
}) => {
  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-bmo-navy text-white flex flex-col transform transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-20 px-6 flex items-center justify-between border-b border-white/10">
          <div>
            <div className="text-xl font-bold tracking-wide">BMO Sentinel</div>
            <div className="text-xs text-slate-300">Digital Banking Prototype</div>
          </div>
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-2 rounded hover:bg-white/10"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <p className="px-3 py-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
            Banking
          </p>

          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                onSelectSection(id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
                activeSection === id
                  ? 'bg-white/15 text-white font-semibold'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={18} />
              <span className="flex-1 text-left">{label}</span>

              {id === 'transactions' && flaggedCount > 0 && (
                <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs">
                  {flaggedCount}
                </span>
              )}

              {id === 'cards' && isCardLocked && <Lock size={15} />}
            </button>
          ))}
        </nav>

        <div className="m-4 rounded-lg border border-white/10 bg-white/5 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <AlertTriangle size={15} className="text-amber-400" />
            Demo environment
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            All transactions and account information are fictional.
          </p>
        </div>
      </aside>
    </>
  );
};
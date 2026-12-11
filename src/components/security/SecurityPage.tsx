import React from 'react';
import {
  ShieldCheck,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileWarning,
} from 'lucide-react';
import { CardControlsState, Transaction, NavSection } from '../../types/banking';

interface SecurityPageProps {
  cardState: CardControlsState;
  transactions: Transaction[];
  onNavigate: (section: NavSection) => void;
}

export const SecurityPage: React.FC<SecurityPageProps> = ({
  cardState,
  transactions,
  onNavigate,
}) => {
  const flaggedCount = transactions.filter((t) => t.status === 'Flagged').length;
  const underReviewCount = transactions.filter((t) => t.status === 'Under Review').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Account Security Posture
            </span>
            <ShieldCheck className="h-5 w-5 text-bmo-blue" />
          </div>
          <p className="text-lg font-bold text-bmo-navy">
            {flaggedCount === 0 ? 'Protected — No Open Flags' : 'Attention Needed'}
          </p>
          <p className="text-xs text-slate-600">
            Real-time rule simulation active for velocity, amount, and location shifts.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Debit Card Status
            </span>
            {cardState.isLocked ? (
              <Lock className="h-5 w-5 text-bmo-red" />
            ) : (
              <Unlock className="h-5 w-5 text-emerald-600" />
            )}
          </div>
          <p className="text-lg font-bold text-bmo-navy">
            {cardState.isLocked ? 'Card Locked' : 'Card Unlocked'}
          </p>
          <p className="text-xs text-slate-600">
            {cardState.maskedNumber} • International:{' '}
            {cardState.internationalEnabled ? 'On' : 'Off'}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Suspicious Activity Summary
            </span>
            <AlertTriangle className="h-5 w-5 text-bmo-red" />
          </div>
          <p className="text-lg font-bold text-bmo-navy">
            {flaggedCount} Flagged • {underReviewCount} Under Review
          </p>
          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className="text-xs font-semibold text-bmo-blue hover:underline"
          >
            Review alerts now →
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-card p-6 space-y-4">
        <h2 className="text-base font-bold text-bmo-navy">
          What To Do If You Spot an Unfamiliar Transaction
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="font-mono font-bold text-bmo-blue">STEP 01</span>
            <p className="font-bold text-slate-900 text-sm">Lock Your Card Immediately</p>
            <p className="leading-relaxed">
              Temporarily lock your debit card in Card Controls to help stop additional unauthorized
              card authorizations while you investigate.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('cards')}
              className="pt-1 font-semibold text-bmo-blue hover:underline inline-block"
            >
              Go to Card Controls →
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="font-mono font-bold text-bmo-blue">STEP 02</span>
            <p className="font-bold text-slate-900 text-sm">Review & Mark Suspicious</p>
            <p className="leading-relaxed">
              Check the merchant name, date, time, and location. If you do not recognize it, mark it
              suspicious rather than ignoring the alert.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="pt-1 font-semibold text-bmo-blue hover:underline inline-block"
            >
              Inspect Transactions →
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="font-mono font-bold text-bmo-blue">STEP 03</span>
            <p className="font-bold text-slate-900 text-sm">Submit a Dispute Report</p>
            <p className="leading-relaxed">
              Log a formal dispute with the reason and details so the charge can be investigated.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('disputes')}
              className="pt-1 font-semibold text-bmo-blue hover:underline inline-flex items-center gap-1"
            >
              <FileWarning className="h-3.5 w-3.5" /> Open Dispute Form →
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-6 space-y-3">
          <h2 className="text-base font-bold text-bmo-navy">Fraud Prevention Tips</h2>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-bmo-blue shrink-0 mt-0.5" />
              <span>Review chequing and savings statements regularly to spot small test charges early.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-bmo-blue shrink-0 mt-0.5" />
              <span>Keep international card permissions disabled when not travelling abroad.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-bmo-blue shrink-0 mt-0.5" />
              <span>Never share one-time passcodes, PINs, or online banking credentials via links or calls.</span>
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-6 space-y-3">
          <h2 className="text-base font-bold text-bmo-navy">Research & Educational Sources</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            This student portfolio prototype draws inspiration from industry fraud-prevention themes and
            customer monitoring practices:
          </p>
          <ul className="space-y-2 text-xs">
            <li>
              <a
                href="https://www.bmo.com/ir/archive/en/bmo_ar2025.pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-bmo-blue hover:underline"
              >
                <span>BMO 2025 Annual Report (PDF)</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </li>
            <li>
              <a
                href="https://www.bmo.com/en-ca/main/personal/security-centre/report-fraud/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-bmo-blue hover:underline"
              >
                <span>BMO Fraud Prevention & Reporting</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
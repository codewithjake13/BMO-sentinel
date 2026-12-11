import React from 'react';
import {
  X,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  MapPin,
  Calendar,
  CreditCard,
  Hash,
  FileWarning,
} from 'lucide-react';
import { Transaction } from '../../types/banking';
import { formatCurrency, formatReadableDate } from '../../utils/fraudEngine';
import { StatusBadge } from '../common/StatusBadge';

interface TransactionDetailDrawerProps {
  transaction: Transaction | null;
  onClose: () => void;
  onConfirmSafe: (id: string) => void;
  onMarkSuspicious: (id: string) => void;
  onReportDispute: (txn: Transaction) => void;
}

export const TransactionDetailDrawer: React.FC<TransactionDetailDrawerProps> = ({
  transaction,
  onClose,
  onConfirmSafe,
  onMarkSuspicious,
  onReportDispute,
}) => {
  if (!transaction) return null;

  const hasReasons = transaction.flagReasons && transaction.flagReasons.length > 0;
  const isPositive = transaction.amount > 0;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white h-full shadow-elevated flex flex-col overflow-hidden border-l border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-xs font-mono text-slate-500">{transaction.id}</span>
            <h2 className="text-lg font-bold text-bmo-navy">{transaction.merchant}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
            aria-label="Close transaction details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <p className="text-xs text-slate-500 mb-1">Transaction Amount</p>
              <p
                className={`text-2xl font-bold font-mono ${
                  isPositive ? 'text-emerald-700' : 'text-bmo-navy'
                }`}
              >
                {formatCurrency(transaction.amount, isPositive)}
              </p>
            </div>
            <StatusBadge status={transaction.status} />
          </div>

          {hasReasons && (
            <div className="rounded-xl border border-bmo-redBorder bg-bmo-redLight p-4 space-y-3">
              <div className="flex items-center gap-2 text-bmo-red font-bold text-sm">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Simulated Fraud Alert Analysis</span>
              </div>
              <p className="text-xs text-slate-600">
                Rule-based educational simulation — not a production banking fraud decision.
              </p>

              <div className="space-y-3 pt-1">
                {transaction.flagReasons!.map((reason, idx) => (
                  <div
                    key={`${reason.ruleId}-${idx}`}
                    className="bg-white rounded-lg p-3.5 border border-red-200 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{reason.title}</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-bmo-red">
                        {reason.riskLevel} Risk
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{reason.explanation}</p>
                    <div className="pt-1">
                      <p className="text-[11px] font-semibold text-slate-800 mb-1">
                        Recommended Next Steps:
                      </p>
                      <ul className="list-disc list-inside text-xs text-slate-600 space-y-0.5">
                        {reason.recommendedSteps.map((step, sIdx) => (
                          <li key={sIdx}>{step}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Receipt & Account Metadata
            </h3>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white px-4">
              <div className="py-3 flex items-center justify-between text-xs">
                <span className="text-slate-500 inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" /> Date & Time
                </span>
                <span className="font-medium text-slate-900">
                  {formatReadableDate(transaction.date)} at {transaction.time}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between text-xs">
                <span className="text-slate-500 inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-400" /> Location / Channel
                </span>
                <span className="font-medium text-slate-900 text-right">{transaction.location}</span>
              </div>
              <div className="py-3 flex items-center justify-between text-xs">
                <span className="text-slate-500 inline-flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-slate-400" /> Payment Method
                </span>
                <span className="font-medium text-slate-900">{transaction.paymentMethod}</span>
              </div>
              <div className="py-3 flex items-center justify-between text-xs">
                <span className="text-slate-500 inline-flex items-center gap-2">
                  <Hash className="h-4 w-4 text-slate-400" /> Reference ID
                </span>
                <span className="font-mono text-slate-700">{transaction.referenceNumber}</span>
              </div>
              <div className="py-3 flex items-center justify-between text-xs">
                <span className="text-slate-500">Account & Category</span>
                <span className="font-medium text-slate-900">
                  {transaction.accountType} • {transaction.category}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2.5">
          {transaction.amount < 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onConfirmSafe(transaction.id)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-white text-bmo-darkBlue border border-sky-300 hover:bg-bmo-lightBlue transition-colors"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>I Recognize This</span>
              </button>
              <button
                type="button"
                onClick={() => onMarkSuspicious(transaction.id)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-bmo-red text-white hover:bg-red-700 transition-colors"
              >
                <ShieldAlert className="h-4 w-4" />
                <span>Mark Suspicious</span>
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => onReportDispute(transaction)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-bmo-navy text-white hover:bg-bmo-slate transition-colors"
          >
            <FileWarning className="h-4 w-4" />
            <span>Open Dispute Report for This Transaction</span>
          </button>
        </div>
      </div>
    </div>
  );
};
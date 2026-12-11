import React from 'react';
import {
  Wallet,
  PiggyBank,
  CreditCard,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  Lock,
  Unlock,
  ChevronRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Transaction, CardControlsState, NavSection } from '../../types/banking';
import { CUSTOMER_PROFILE } from '../../data/mockBankingData';
import { formatCurrency, formatReadableDate } from '../../utils/fraudEngine';
import { StatusBadge } from '../common/StatusBadge';

interface OverviewPageProps {
  transactions: Transaction[];
  cardState: CardControlsState;
  onSelectTransaction: (txn: Transaction) => void;
  onNavigate: (section: NavSection) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  transactions,
  cardState,
  onSelectTransaction,
  onNavigate,
}) => {
  const activeFlagged = transactions.filter((t) => t.status === 'Flagged');
  const octoberExpenses = transactions
    .filter((t) => t.date.startsWith('2026-10') && t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const categoryTotals = transactions
    .filter((t) => t.amount < 0)
    .reduce<Record<string, number>>((acc, txn) => {
      acc[txn.category] = (acc[txn.category] || 0) + Math.abs(txn.amount);
      return acc;
    }, {});

  const chartData = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category: category.split(' ')[0],
      fullCategory: category,
      amount: Number(amount.toFixed(2)),
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6);

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {activeFlagged.length > 0 && (
        <div className="rounded-xl bg-bmo-redLight border border-bmo-redBorder p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-bmo-red text-white shrink-0 mt-0.5">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-bmo-red">
                Action Recommended: {activeFlagged.length} Potentially Suspicious Transaction
                {activeFlagged.length > 1 ? 's' : ''} Detected
              </h2>
              <p className="text-xs text-slate-700 mt-0.5">
                Our simulated rule engine flagged unusual amounts, rapid transactions, or out-of-region activity.
                Review each alert to confirm legitimacy or lock your card.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('cards')}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-bmo-navy border border-slate-300 hover:bg-slate-50 transition-colors"
            >
              Manage Card Lock
            </button>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-bmo-red text-white hover:bg-red-700 transition-colors"
            >
              Review Flagged Alerts
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Chequing Account
            </span>
            <div className="p-2 rounded-lg bg-bmo-lightBlue text-bmo-blue">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-bmo-navy font-mono">
            {formatCurrency(CUSTOMER_PROFILE.chequingBalance)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Acct {CUSTOMER_PROFILE.chequingAccountNumber} • Available
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Savings Account
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <PiggyBank className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-bmo-navy font-mono">
            {formatCurrency(CUSTOMER_PROFILE.savingsBalance)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Acct {CUSTOMER_PROFILE.savingsAccountNumber} • High-Interest
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Oct 2026 Spending
            </span>
            <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-bmo-navy font-mono">
            {formatCurrency(octoberExpenses)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Includes flagged & verified debits</p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Flagged Alerts
            </span>
            <div
              className={`p-2 rounded-lg ${
                activeFlagged.length > 0
                  ? 'bg-bmo-redLight text-bmo-red'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`text-2xl font-bold font-mono ${
              activeFlagged.length > 0 ? 'text-bmo-red' : 'text-emerald-700'
            }`}
          >
            {activeFlagged.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {activeFlagged.length > 0 ? 'Needs customer check' : 'All alerts resolved'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-bmo-navy">Recent Account Activity</h2>
              <p className="text-xs text-slate-500">Click any row to inspect details or fraud reasons</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-bmo-blue hover:text-bmo-darkBlue"
            >
              <span>View all</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentTransactions.map((txn) => {
              const isPositive = txn.amount > 0;
              const isAlert = txn.status === 'Flagged';
              return (
                <button
                  key={txn.id}
                  type="button"
                  onClick={() => onSelectTransaction(txn)}
                  className={`w-full text-left px-5 py-3.5 flex items-center justify-between gap-4 transition-colors ${
                    isAlert ? 'bg-bmo-redLight/40 hover:bg-bmo-redLight/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${
                        isPositive
                          ? 'bg-emerald-100 text-emerald-700'
                          : isAlert
                          ? 'bg-bmo-red text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {isPositive ? (
                        <ArrowDownRight className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {txn.merchant}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatReadableDate(txn.date)} • {txn.category} • {txn.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <StatusBadge status={txn.status} />
                    <span
                      className={`text-sm font-bold font-mono ${
                        isPositive ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {formatCurrency(txn.amount, isPositive)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-base font-bold text-bmo-navy">Top Spending Categories</h2>
                <p className="text-xs text-slate-500">CAD spend across top categories</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('insights')}
                className="text-xs font-semibold text-bmo-blue hover:underline"
              >
                Full insights
              </button>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(val) => [`$${Number(val ?? 0).toFixed(2)} CAD`, 'Spent']}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.fullCategory || ''
                    }
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="amount" fill="#0075BE" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Debit Card Status
              </span>
              {cardState.isLocked ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-bmo-red">
                  <Lock className="h-3.5 w-3.5" /> Locked
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <Unlock className="h-3.5 w-3.5" /> Active
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-bmo-navy">{cardState.cardType}</p>
            <p className="text-xs font-mono text-slate-500 mt-0.5">{cardState.maskedNumber}</p>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <ShieldCheck className="h-4 w-4 text-bmo-blue" />
                Daily limit: ${cardState.dailyLimit.toLocaleString()}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('cards')}
                className="text-xs font-semibold text-bmo-blue hover:text-bmo-darkBlue"
              >
                Card Controls →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
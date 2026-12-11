import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Transaction } from '../../types/banking';
import { HISTORICAL_MONTHLY_TRENDS } from '../../data/mockBankingData';
import { formatCurrency } from '../../utils/fraudEngine';

interface InsightsPageProps {
  transactions: Transaction[];
}

const PIE_COLORS = ['#0075BE', '#0A1E36', '#0EA5E9', '#10B981', '#F59E0B', '#ED1C24', '#6366F1'];

export const InsightsPage: React.FC<InsightsPageProps> = ({ transactions }) => {
  const expenses = transactions.filter((t) => t.amount < 0);
  const income = transactions.filter((t) => t.amount > 0);

  const totalExpenses = expenses.reduce((s, t) => s + Math.abs(t.amount), 0);
  const totalIncome = income.reduce((s, t) => s + t.amount, 0);

  const byCategoryMap = expenses.reduce<Record<string, number>>((acc, txn) => {
    acc[txn.category] = (acc[txn.category] || 0) + Math.abs(txn.amount);
    return acc;
  }, {});

  const categoryBreakdown = Object.entries(byCategoryMap)
    .map(([name, value]) => ({
      name,
      value: Number(value.toFixed(2)),
      pct: totalExpenses > 0 ? ((value / totalExpenses) * 100).toFixed(1) : '0.0',
    }))
    .sort((a, b) => b.value - a.value);

  const topCategory = categoryBreakdown[0];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Recorded Inflows (Oct)
          </p>
          <p className="text-2xl font-bold font-mono text-emerald-700 mt-2">
            {formatCurrency(totalIncome, true)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Direct payroll deposits in sample ledger</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Recorded Outflows (Oct)
          </p>
          <p className="text-2xl font-bold font-mono text-bmo-navy mt-2">
            {formatCurrency(totalExpenses)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Includes high-value & flagged items</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Highest Spend Category
          </p>
          <p className="text-lg font-bold text-bmo-navy mt-2">
            {topCategory ? topCategory.name : 'N/A'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {topCategory
              ? `${formatCurrency(topCategory.value)} (${topCategory.pct}% of debits)`
              : 'No debit activity'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-6">
          <h2 className="text-base font-bold text-bmo-navy mb-1">Spending by Category</h2>
          <p className="text-xs text-slate-500 mb-4">Share of recorded debit spending (CAD)</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {categoryBreakdown.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => [`$${Number(val ?? 0).toFixed(2)} CAD`, 'Spend']}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            {categoryBreakdown.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between px-2 py-1 rounded bg-slate-50">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  <span className="truncate text-slate-700">{item.name}</span>
                </span>
                <span className="font-mono font-semibold text-slate-900 ml-2">{item.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-card p-6">
          <h2 className="text-base font-bold text-bmo-navy mb-1">Income vs. Expenses Trend</h2>
          <p className="text-xs text-slate-500 mb-4">6-month simulated monthly comparison (CAD)</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={HISTORICAL_MONTHLY_TRENDS}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  formatter={(val) => [`$${Number(val ?? 0).toLocaleString()} CAD`, '']}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="income" name="Income" fill="#0075BE" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#0A1E36" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5">
        <h3 className="text-sm font-bold text-bmo-navy mb-1">Plain-Language Spending Summary</h3>
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          In the sample October ledger, total recorded outflows are{' '}
          <strong className="font-mono">{formatCurrency(totalExpenses)}</strong> against{' '}
          <strong className="font-mono">{formatCurrency(totalIncome)}</strong> in payroll deposits.
          Notice that high-value and out-of-region flagged purchases (such as electronics and travel)
          substantially lift October expenses compared with your May–September baseline of roughly
          $2,890–$3,490 per month.
        </p>
      </div>
    </div>
  );
};
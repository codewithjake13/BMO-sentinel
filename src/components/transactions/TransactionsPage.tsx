import React, { useState, useMemo } from 'react';
import {
  Search,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ArrowUpDown,
  RotateCcw,
  Eye,
} from 'lucide-react';
import { Transaction, TransactionCategory, TransactionStatus } from '../../types/banking';
import { formatCurrency, formatReadableDate } from '../../utils/fraudEngine';
import { StatusBadge } from '../common/StatusBadge';

interface TransactionsPageProps {
  transactions: Transaction[];
  onSelectTransaction: (txn: Transaction) => void;
  onConfirmSafe: (id: string) => void;
  onMarkSuspicious: (id: string) => void;
}

const CATEGORIES: ('All' | TransactionCategory)[] = [
  'All',
  'Groceries',
  'Dining & Coffee',
  'Transit & Fuel',
  'Utilities & Bills',
  'Shopping & Retail',
  'Travel & Lodging',
  'Entertainment',
  'Income & Payroll',
];

type SortField = 'date' | 'amount';
type SortDirection = 'asc' | 'desc';

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  transactions,
  onSelectTransaction,
  onConfirmSafe,
  onMarkSuspicious,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | TransactionCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'FlaggedOnly' | TransactionStatus>('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const flaggedTransactions = useMemo(
    () => transactions.filter((t) => t.status === 'Flagged'),
    [transactions]
  );

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = transactions.filter((txn) => {
      const matchesSearch =
        !q ||
        txn.merchant.toLowerCase().includes(q) ||
        txn.location.toLowerCase().includes(q) ||
        txn.category.toLowerCase().includes(q) ||
        txn.id.toLowerCase().includes(q);

      const matchesCategory = selectedCategory === 'All' || txn.category === selectedCategory;

      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'FlaggedOnly' && txn.status === 'Flagged') ||
        txn.status === statusFilter;

      const matchesStart = !startDate || txn.date >= startDate;
      const matchesEnd = !endDate || txn.date <= endDate;

      return matchesSearch && matchesCategory && matchesStatus && matchesStart && matchesEnd;
    });

    return [...matched].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'date') {
        comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      } else {
        comparison = Math.abs(a.amount) - Math.abs(b.amount);
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [transactions, searchQuery, selectedCategory, statusFilter, startDate, endDate, sortField, sortDirection]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setStatusFilter('All');
    setStartDate('');
    setEndDate('');
    setSortField('date');
    setSortDirection('desc');
  };

  return (
    <div className="space-y-6">
      <section
        aria-label="Suspicious Transaction Alerts"
        className="bg-white rounded-xl border border-bmo-redBorder shadow-card overflow-hidden"
      >
        <div className="px-5 py-4 bg-bmo-redLight border-b border-bmo-redBorder flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-bmo-red shrink-0" />
            <div>
              <h2 className="text-base font-bold text-bmo-navy">
                Suspicious Activity Detection ({flaggedTransactions.length} Active Alert
                {flaggedTransactions.length === 1 ? '' : 's'})
              </h2>
              <p className="text-xs text-slate-600">
                Rule-based educational simulation flagging large amounts, rapid velocity, unexpected locations, or baseline spikes.
              </p>
            </div>
          </div>
        </div>

        {flaggedTransactions.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-600">
            No unreviewed flagged transactions right now. Any transaction you mark as suspicious or verify appears in the ledger below.
          </div>
        ) : (
          <div className="divide-y divide-red-100">
            {flaggedTransactions.map((txn) => (
              <div
                key={txn.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-red-50/40 transition-colors"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-bold text-bmo-navy">{txn.merchant}</span>
                    <span className="text-sm font-bold font-mono text-bmo-red">
                      {formatCurrency(txn.amount)}
                    </span>
                    <StatusBadge status={txn.status} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {formatReadableDate(txn.date)} at {txn.time} • {txn.location} • {txn.paymentMethod}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {txn.flagReasons?.map((reason, i) => (
                      <div
                        key={i}
                        className="text-xs bg-white border border-red-200 rounded-lg px-3 py-2 text-slate-700"
                      >
                        <span className="font-semibold text-bmo-red">{reason.title}: </span>
                        <span>{reason.explanation}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectTransaction(txn)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Details & Steps</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onConfirmSafe(txn.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white text-bmo-darkBlue border border-sky-300 hover:bg-bmo-lightBlue transition-colors"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Confirm Safe</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onMarkSuspicious(txn.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-bmo-red text-white hover:bg-red-700 transition-colors"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>Mark Suspicious</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-white rounded-xl border border-slate-200 shadow-card p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-bmo-navy">Complete Transaction History</h2>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-bmo-navy self-start md:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search merchant, location, or ID..."
              aria-label="Search transactions"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-bmo-blue focus:border-bmo-blue"
            />
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as 'All' | TransactionCategory)}
              aria-label="Filter by category"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-bmo-blue"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | 'FlaggedOnly' | TransactionStatus)
              }
              aria-label="Filter by status"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-bmo-blue"
            >
              <option value="All">All Statuses</option>
              <option value="FlaggedOnly">Flagged Alerts Only</option>
              <option value="Under Review">Under Review</option>
              <option value="Verified">Verified Safe</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleSort('date')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                sortField === 'date'
                  ? 'bg-bmo-lightBlue text-bmo-darkBlue border-sky-300'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>Date {sortField === 'date' ? (sortDirection === 'desc' ? '↓' : '↑') : ''}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleSort('amount')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                sortField === 'amount'
                  ? 'bg-bmo-lightBlue text-bmo-darkBlue border-sky-300'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>Amount {sortField === 'amount' ? (sortDirection === 'desc' ? '↓' : '↑') : ''}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-600">
          <span className="font-medium">Date Range:</span>
          <label className="inline-flex items-center gap-1.5">
            <span>From</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2.5 py-1 rounded-md border border-slate-300 text-xs"
            />
          </label>
          <label className="inline-flex items-center gap-1.5">
            <span>To</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2.5 py-1 rounded-md border border-slate-300 text-xs"
            />
          </label>
          <span className="ml-auto text-slate-500">
            Showing <strong>{filteredAndSorted.length}</strong> of {transactions.length} transactions
          </span>
        </div>

        {filteredAndSorted.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50">
            <p className="text-sm font-semibold text-slate-800">No matching transactions found</p>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your search keywords, category, date range, or status filter.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 px-4 py-2 rounded-lg text-xs font-semibold bg-bmo-blue text-white hover:bg-bmo-darkBlue"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 bg-slate-50/70">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Merchant & Location</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredAndSorted.map((txn) => {
                  const isPositive = txn.amount > 0;
                  const isFlagged = txn.status === 'Flagged';
                  return (
                    <tr
                      key={txn.id}
                      onClick={() => onSelectTransaction(txn)}
                      className={`cursor-pointer transition-colors ${
                        isFlagged ? 'bg-bmo-redLight/40 hover:bg-bmo-redLight/75' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600 font-mono">
                        {formatReadableDate(txn.date)} • {txn.time}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{txn.merchant}</div>
                        <div className="text-xs text-slate-500">{txn.location}</div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-700">
                        {txn.category}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={txn.status} />
                      </td>
                      <td
                        className={`py-3.5 px-4 whitespace-nowrap text-right font-mono font-bold ${
                          isPositive ? 'text-emerald-700' : 'text-slate-900'
                        }`}
                      >
                        {formatCurrency(txn.amount, isPositive)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
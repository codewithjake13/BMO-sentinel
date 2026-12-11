import React, { useState, useEffect } from 'react';
import { FileWarning, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { Transaction, DisputeReport, DisputeReason } from '../../types/banking';
import { formatCurrency, formatReadableDate } from '../../utils/fraudEngine';

interface DisputesPageProps {
  transactions: Transaction[];
  preselectedTransactionId: string | null;
  disputes: DisputeReport[];
  onSubmitDispute: (report: DisputeReport) => void;
}

const DISPUTE_REASONS: DisputeReason[] = [
  'Unrecognized merchant or charge',
  'Duplicate transaction billed',
  'Incorrect transaction amount',
  'Card lost, stolen, or compromised',
  'Subscription cancelled but still charged',
];

export const DisputesPage: React.FC<DisputesPageProps> = ({
  transactions,
  preselectedTransactionId,
  disputes,
  onSubmitDispute,
}) => {
  const disputableTxns = transactions.filter((t) => t.amount < 0);
  const [selectedTxnId, setSelectedTxnId] = useState<string>(
    preselectedTransactionId || disputableTxns[0]?.id || ''
  );
  const [reason, setReason] = useState<DisputeReason | ''>('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<{ transaction?: string; reason?: string; description?: string }>({});
  const [confirmationMsg, setConfirmationMsg] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedTransactionId) {
      setSelectedTxnId(preselectedTransactionId);
      setConfirmationMsg(null);
    }
  }, [preselectedTransactionId]);

  const selectedTxn = transactions.find((t) => t.id === selectedTxnId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { transaction?: string; reason?: string; description?: string } = {};

    if (!selectedTxn) {
      nextErrors.transaction = 'Please select a debit transaction to report.';
    }
    if (!reason) {
      nextErrors.reason = 'Please choose a reason for reporting this transaction.';
    }
    if (!description.trim() || description.trim().length < 10) {
      nextErrors.description = 'Please enter at least 10 characters explaining what looks wrong.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !selectedTxn || !reason) return;

    const newReport: DisputeReport = {
      id: `DSP-${Math.floor(100000 + Math.random() * 900000)}`,
      transactionId: selectedTxn.id,
      merchant: selectedTxn.merchant,
      amount: selectedTxn.amount,
      transactionDate: selectedTxn.date,
      reason,
      description: description.trim(),
      submittedAt: new Date().toLocaleString('en-CA', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: 'Submitted - Under Investigation',
    };

    onSubmitDispute(newReport);
    setConfirmationMsg(
      `Dispute report ${newReport.id} recorded locally for ${selectedTxn.merchant} (${formatCurrency(
        selectedTxn.amount
      )}). No real bank claim was sent.`
    );
    setReason('');
    setDescription('');
    setErrors({});
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-card p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="p-2 rounded-lg bg-bmo-redLight text-bmo-red">
            <FileWarning className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-bmo-navy">Submit a Transaction Dispute</h2>
            <p className="text-xs text-slate-500">
              Demo dispute workflow — submissions persist in local storage only.
            </p>
          </div>
        </div>

        {confirmationMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3 text-xs sm:text-sm text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Report Logged in Demo Session</p>
              <p className="mt-0.5">{confirmationMsg}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="dispute-txn" className="block text-xs font-bold text-slate-700 mb-1.5">
              Select Transaction *
            </label>
            <select
              id="dispute-txn"
              value={selectedTxnId}
              onChange={(e) => setSelectedTxnId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-bmo-blue"
            >
              {disputableTxns.map((txn) => (
                <option key={txn.id} value={txn.id}>
                  {formatReadableDate(txn.date)} — {txn.merchant} ({formatCurrency(txn.amount)}) [{txn.id}]
                </option>
              ))}
            </select>
            {errors.transaction && (
              <p className="mt-1 text-xs text-bmo-red flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" /> {errors.transaction}
              </p>
            )}
          </div>

          {selectedTxn && (
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-slate-800">{selectedTxn.merchant}</span> •{' '}
                <span className="text-slate-600">{selectedTxn.location}</span>
              </div>
              <span className="font-mono font-bold text-bmo-navy">
                {formatCurrency(selectedTxn.amount)}
              </span>
            </div>
          )}

          <div>
            <label htmlFor="dispute-reason" className="block text-xs font-bold text-slate-700 mb-1.5">
              Reason for Reporting *
            </label>
            <select
              id="dispute-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as DisputeReason | '')}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-bmo-blue"
            >
              <option value="">Choose a reason...</option>
              {DISPUTE_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            {errors.reason && (
              <p className="mt-1 text-xs text-bmo-red flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" /> {errors.reason}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="dispute-desc" className="block text-xs font-bold text-slate-700 mb-1.5">
              Additional Details *
            </label>
            <textarea
              id="dispute-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain why you do not recognize this charge or describe what happened..."
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-bmo-blue"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-bmo-red flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" /> {errors.description}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-2.5 rounded-lg text-sm font-bold bg-bmo-blue text-white hover:bg-bmo-darkBlue transition-colors"
          >
            Submit Dispute Report
          </button>
        </form>
      </div>

      <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-card p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-bmo-navy">Submitted Demo Reports</h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
            {disputes.length}
          </span>
        </div>

        {disputes.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
            No dispute reports submitted yet in this session. Use the form to log a sample dispute.
          </div>
        ) : (
          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {disputes.map((rep) => (
              <div
                key={rep.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-bmo-navy">{rep.id}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    <Clock className="h-3 w-3" /> {rep.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                  <span>{rep.merchant}</span>
                  <span className="font-mono text-bmo-red">{formatCurrency(rep.amount)}</span>
                </div>
                <p className="text-xs font-medium text-bmo-darkBlue">{rep.reason}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{rep.description}</p>
                <p className="text-[11px] text-slate-400">Logged {rep.submittedAt}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
import React, { useState } from 'react';
import {
  Lock,
  Unlock,
  ShieldCheck,
  Globe,
  ShoppingBag,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { CardControlsState } from '../../types/banking';

interface CardsPageProps {
  cardState: CardControlsState;
  onUpdateCardState: (updater: (prev: CardControlsState) => CardControlsState) => void;
}

export const CardsPage: React.FC<CardsPageProps> = ({ cardState, onUpdateCardState }) => {
  const [pendingLockAction, setPendingLockAction] = useState<'lock' | 'unlock' | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const confirmLockToggle = () => {
    if (!pendingLockAction) return;
    const nextLocked = pendingLockAction === 'lock';
    const nowLabel = new Date().toLocaleString('en-CA', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

    onUpdateCardState((prev) => ({
      ...prev,
      isLocked: nextLocked,
      lastUpdated: nowLabel,
    }));

    setFeedbackBanner(
      nextLocked
        ? `Card ${cardState.maskedNumber} is now LOCKED. New debit purchases and ATM withdrawals are paused in this demo.`
        : `Card ${cardState.maskedNumber} is now UNLOCKED and active for everyday transactions.`
    );
    setPendingLockAction(null);
  };

  const toggleSetting = (field: 'onlineTransactionsEnabled' | 'internationalEnabled') => {
    onUpdateCardState((prev) => ({
      ...prev,
      [field]: !prev[field],
      lastUpdated: new Date().toLocaleString('en-CA', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));
    setFeedbackBanner('Card channel preferences saved to local demo storage.');
  };

  const handleLimitChange = (newLimit: number) => {
    onUpdateCardState((prev) => ({
      ...prev,
      dailyLimit: newLimit,
      lastUpdated: new Date().toLocaleString('en-CA', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));
    setFeedbackBanner(`Daily spending limit updated to $${newLimit.toLocaleString()} CAD.`);
  };

  return (
    <div className="space-y-6">
      {feedbackBanner && (
        <div className="rounded-xl bg-bmo-lightBlue border border-sky-200 px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-bmo-darkBlue">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-bmo-blue" />
            <span>{feedbackBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {pendingLockAction && (
        <div className="rounded-xl bg-amber-50 border border-amber-300 p-5 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {pendingLockAction === 'lock'
                  ? 'Confirm Temporary Card Lock'
                  : 'Confirm Unlocking Your Debit Card'}
              </h3>
              <p className="text-xs text-slate-700 mt-1">
                {pendingLockAction === 'lock'
                  ? `Locking ${cardState.maskedNumber} immediately blocks new point-of-sale and online debit authorizations while keeping pre-authorized bills intact.`
                  : `Unlocking ${cardState.maskedNumber} restores normal debit card spending up to your $${cardState.dailyLimit.toLocaleString()} daily limit.`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 pl-8">
            <button
              type="button"
              onClick={confirmLockToggle}
              className={`px-4 py-2 rounded-lg text-xs font-semibold text-white transition-colors ${
                pendingLockAction === 'lock'
                  ? 'bg-bmo-red hover:bg-red-700'
                  : 'bg-bmo-blue hover:bg-bmo-darkBlue'
              }`}
            >
              {pendingLockAction === 'lock' ? 'Yes, Lock Card' : 'Yes, Unlock Card'}
            </button>
            <button
              type="button"
              onClick={() => setPendingLockAction(null)}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-300 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div
            className={`rounded-2xl p-6 text-white shadow-elevated transition-all ${
              cardState.isLocked
                ? 'bg-gradient-to-br from-slate-800 via-slate-900 to-bmo-red/80 ring-2 ring-bmo-red'
                : 'bg-gradient-to-br from-bmo-navy via-bmo-slate to-bmo-blue'
            }`}
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-xs uppercase tracking-widest text-sky-200 font-semibold">
                  BMO Sentinel Virtual Card
                </p>
                <p className="text-xs text-slate-300 mt-0.5">{cardState.cardType}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  cardState.isLocked
                    ? 'bg-bmo-red text-white'
                    : 'bg-emerald-400/20 text-emerald-200 border border-emerald-300/30'
                }`}
              >
                {cardState.isLocked ? (
                  <>
                    <Lock className="h-3.5 w-3.5" /> LOCKED
                  </>
                ) : (
                  <>
                    <Unlock className="h-3.5 w-3.5" /> ACTIVE
                  </>
                )}
              </span>
            </div>

            <p className="font-mono text-xl sm:text-2xl tracking-wider mb-6">
              {cardState.maskedNumber}
            </p>

            <div className="flex items-end justify-between text-xs">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-300">Cardholder</p>
                <p className="font-semibold tracking-wide mt-0.5">{cardState.cardholderName}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wider text-slate-300">Expires</p>
                <p className="font-mono font-semibold mt-0.5">{cardState.expiryDate}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Current Card Status</span>
              <span className="text-xs text-slate-400">Updated {cardState.lastUpdated}</span>
            </div>

            <button
              type="button"
              onClick={() => setPendingLockAction(cardState.isLocked ? 'unlock' : 'lock')}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white transition-colors ${
                cardState.isLocked
                  ? 'bg-bmo-blue hover:bg-bmo-darkBlue'
                  : 'bg-bmo-red hover:bg-red-700'
              }`}
            >
              {cardState.isLocked ? (
                <>
                  <Unlock className="h-4 w-4" />
                  <span>Unlock Debit Card</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  <span>Lock Debit Card</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-card p-6 space-y-6">
          <div>
            <h2 className="text-base font-bold text-bmo-navy">Spending & Channel Safeguards</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Changes persist automatically in your browser’s local storage for this demo session.
            </p>
          </div>

          <div className="space-y-4 divide-y divide-slate-100">
            <div className="pt-1 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-bmo-lightBlue text-bmo-blue mt-0.5">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Online & Card-Not-Present</p>
                  <p className="text-xs text-slate-500">
                    Allow e-commerce and recurring online debit card transactions.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={cardState.onlineTransactionsEnabled}
                onClick={() => toggleSetting('onlineTransactionsEnabled')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  cardState.onlineTransactionsEnabled
                    ? 'bg-bmo-blue text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {cardState.onlineTransactionsEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="pt-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-amber-50 text-amber-700 mt-0.5">
                  <Globe className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">International Transactions</p>
                  <p className="text-xs text-slate-500">
                    Enable foreign merchant charges outside Canada.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={cardState.internationalEnabled}
                onClick={() => toggleSetting('internationalEnabled')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  cardState.internationalEnabled
                    ? 'bg-bmo-blue text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {cardState.internationalEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="pt-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-bmo-blue" />
                  Daily Spending Limit
                </span>
                <span className="font-mono text-sm font-bold text-bmo-navy">
                  ${cardState.dailyLimit.toLocaleString()} CAD
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[1000, 2500, 5000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleLimitChange(amt)}
                    className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      cardState.dailyLimit === amt
                        ? 'bg-bmo-navy text-white border-bmo-navy'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    ${amt.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
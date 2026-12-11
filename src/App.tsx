import { useState, useMemo } from 'react';
import {
  INITIAL_TRANSACTIONS,
  INITIAL_CARD_STATE,
} from './data/mockBankingData';
import type {
  Transaction,
  CardControlsState,
  DisputeReport,
  NavSection,
} from './types/banking';
import { evaluateTransactionsWithFraudRules } from './utils/fraudEngine';
import { useLocalStorage } from './hooks/useLocalStorage';
import { PrototypeBanner } from './components/common/PrototypeBanner';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { OverviewPage } from './components/dashboard/OverviewPage';
import { TransactionsPage } from './components/transactions/TransactionsPage';
import { TransactionDetailDrawer } from './components/transactions/TransactionDetailDrawer';
import { CardsPage } from './components/cards/CardsPage';
import { DisputesPage } from './components/disputes/DisputesPage';
import { InsightsPage } from './components/insights/InsightsPage';
import { SecurityPage } from './components/security/SecurityPage';

export default function App() {
  const [activeSection, setActiveSection] = useLocalStorage<NavSection>(
    'bmo_sentinel_nav',
    'overview'
  );
  const [rawTransactions, setRawTransactions] = useLocalStorage<Transaction[]>(
    'bmo_sentinel_transactions_v1',
    INITIAL_TRANSACTIONS
  );
  const [cardState, setCardState] = useLocalStorage<CardControlsState>(
    'bmo_sentinel_card_v1',
    INITIAL_CARD_STATE
  );
  const [disputes, setDisputes] = useLocalStorage<DisputeReport[]>(
    'bmo_sentinel_disputes_v1',
    []
  );

  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);
  const [disputePreselectTxnId, setDisputePreselectTxnId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const evaluatedTransactions = useMemo(
    () => evaluateTransactionsWithFraudRules(rawTransactions),
    [rawTransactions]
  );

  const selectedTransaction = useMemo(
    () => evaluatedTransactions.find((t) => t.id === selectedTransactionId) || null,
    [evaluatedTransactions, selectedTransactionId]
  );

  const flaggedCount = useMemo(
    () => evaluatedTransactions.filter((t) => t.status === 'Flagged').length,
    [evaluatedTransactions]
  );

  const handleConfirmSafe = (id: string) => {
    setRawTransactions((prev) =>
      prev.map((txn) =>
        txn.id === id ? { ...txn, userResolution: 'confirmed_safe', status: 'Verified' } : txn
      )
    );
  };

  const handleMarkSuspicious = (id: string) => {
    setRawTransactions((prev) =>
      prev.map((txn) =>
        txn.id === id
          ? { ...txn, userResolution: 'marked_suspicious', status: 'Under Review' }
          : txn
      )
    );
  };

  const handleOpenDisputeForTransaction = (txn: Transaction) => {
    setSelectedTransactionId(null);
    setDisputePreselectTxnId(txn.id);
    setActiveSection('disputes');
  };

  const handleSubmitDispute = (report: DisputeReport) => {
    setDisputes((prev) => [report, ...prev]);
    setRawTransactions((prev) =>
      prev.map((txn) =>
        txn.id === report.transactionId
          ? { ...txn, userResolution: 'marked_suspicious', status: 'Under Review' }
          : txn
      )
    );
  };

  const handleResetDemo = () => {
    setRawTransactions(INITIAL_TRANSACTIONS);
    setCardState(INITIAL_CARD_STATE);
    setDisputes([]);
    setActiveSection('overview');
    setSelectedTransactionId(null);
    setDisputePreselectTxnId(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <PrototypeBanner onResetDemo={handleResetDemo} />

      <div className="flex-1 flex">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          flaggedCount={flaggedCount}
          isCardLocked={cardState.isLocked}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <TopHeader
            activeSection={activeSection}
            flaggedCount={flaggedCount}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onNavigate={setActiveSection}
          />

          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6">
            {activeSection === 'overview' && (
              <OverviewPage
                transactions={evaluatedTransactions}
                cardState={cardState}
                onSelectTransaction={(txn) => setSelectedTransactionId(txn.id)}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'transactions' && (
              <TransactionsPage
                transactions={evaluatedTransactions}
                onSelectTransaction={(txn) => setSelectedTransactionId(txn.id)}
                onConfirmSafe={handleConfirmSafe}
                onMarkSuspicious={handleMarkSuspicious}
              />
            )}

            {activeSection === 'cards' && (
              <CardsPage cardState={cardState} onUpdateCardState={setCardState} />
            )}

            {activeSection === 'disputes' && (
              <DisputesPage
                transactions={evaluatedTransactions}
                preselectedTransactionId={disputePreselectTxnId}
                disputes={disputes}
                onSubmitDispute={handleSubmitDispute}
              />
            )}

            {activeSection === 'insights' && (
              <InsightsPage transactions={evaluatedTransactions} />
            )}

            {activeSection === 'security' && (
              <SecurityPage
                cardState={cardState}
                transactions={evaluatedTransactions}
                onNavigate={setActiveSection}
              />
            )}
          </main>
        </div>
      </div>

      <TransactionDetailDrawer
        transaction={selectedTransaction}
        onClose={() => setSelectedTransactionId(null)}
        onConfirmSafe={handleConfirmSafe}
        onMarkSuspicious={handleMarkSuspicious}
        onReportDispute={handleOpenDisputeForTransaction}
      />
    </div>
  );
}
import {
  Transaction,
  FraudReason,
} from '../types/banking';

export function formatCurrency(
  amount: number,
  positive = false
): string {
  const formatted = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
  }).format(Math.abs(amount));

  if (amount > 0 && positive) {
    return `+${formatted}`;
  }

  return amount < 0 ? `-${formatted}` : formatted;
}

export function formatReadableDate(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-CA', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function evaluateTransactionsWithFraudRules(
  transactions: Transaction[]
): Transaction[] {
  return transactions.map((transaction) => {
    if (transaction.amount >= 0 || transaction.status === 'Verified') {
      return transaction;
    }

    const reasons: FraudReason[] = [];

    if (Math.abs(transaction.amount) >= 1000) {
      reasons.push({
        ruleId: 'LARGE-001',
        title: 'Large Transaction',
        riskLevel: 'High',
        explanation:
          'This purchase exceeds the demonstration system threshold of $1,000.',
        recommendedSteps: [
          'Check whether you recognize the purchase.',
          'Review the merchant details.',
          'Lock your card if you did not authorize it.',
        ],
      });
    }

    if (
      transaction.location.toLowerCase().includes('unknown') ||
      transaction.location.toLowerCase().includes('unusual')
    ) {
      reasons.push({
        ruleId: 'LOCATION-001',
        title: 'Unusual Location',
        riskLevel: 'Medium',
        explanation:
          'The transaction location is marked as unfamiliar in this demonstration.',
        recommendedSteps: [
          'Check the transaction location.',
          'Confirm whether you made the purchase.',
        ],
      });
    }

    return reasons.length > 0
      ? {
          ...transaction,
          status: 'Flagged' as const,
          flagReasons: reasons,
        }
      : transaction;
  });
}
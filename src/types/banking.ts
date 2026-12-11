export type TransactionStatus =
  | 'Flagged'
  | 'Verified'
  | 'Pending'
  | 'Disputed'
  | 'Under Review';

export type TransactionCategory =
  | 'Groceries'
  | 'Dining & Coffee'
  | 'Transit & Fuel'
  | 'Utilities & Bills'
  | 'Shopping & Retail'
  | 'Travel & Lodging'
  | 'Entertainment'
  | 'Income & Payroll'
  | 'Other';

export type NavSection =
  | 'overview'
  | 'transactions'
  | 'cards'
  | 'disputes'
  | 'insights'
  | 'security';

export type RiskLevel = 'Low' | 'Medium' | 'High';

export type DisputeReason =
  | 'Unrecognized merchant or charge'
  | 'Duplicate transaction billed'
  | 'Incorrect transaction amount'
  | 'Card lost, stolen, or compromised'
  | 'Subscription cancelled but still charged';

export interface FraudReason {
  ruleId: string;
  title: string;
  riskLevel: RiskLevel;
  explanation: string;
  recommendedSteps: string[];
}

export interface Transaction {
  id: string;
  merchant: string;
  amount: number;
  date: string;
  time: string;
  timestamp: string;
  category: TransactionCategory;
  location: string;
  paymentMethod: string;
  referenceNumber: string;
  accountType: string;
  status: TransactionStatus;
  flagReasons?: FraudReason[];
  userResolution?: 'confirmed_safe' | 'marked_suspicious';
}

export interface CardControlsState {
  isLocked: boolean;
  cardType: string;
  maskedNumber: string;
  cardholderName: string;
  expiryDate: string;
  dailyLimit: number;
  onlineTransactionsEnabled: boolean;
  internationalEnabled: boolean;
  lastUpdated: string;
}

export interface DisputeReport {
  id: string;
  transactionId: string;
  merchant: string;
  amount: number;
  transactionDate: string;
  reason: DisputeReason;
  description: string;
  submittedAt: string;
  status: string;
}
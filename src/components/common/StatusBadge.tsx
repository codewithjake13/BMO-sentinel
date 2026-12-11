import React from 'react';
import { TransactionStatus } from '../../types/banking';

interface StatusBadgeProps {
  status: TransactionStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
 const styles: Record<TransactionStatus, string> = {
  Flagged: 'bg-red-100 text-red-700 border-red-200',
  Verified: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-100 text-amber-700 border-amber-200',
  Disputed: 'bg-purple-100 text-purple-700 border-purple-200',
  'Under Review': 'bg-orange-100 text-orange-700 border-orange-200',
};
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
};
import React from 'react';
import { ShieldAlert, RotateCcw } from 'lucide-react';

interface PrototypeBannerProps {
  onResetDemo: () => void;
}

export const PrototypeBanner: React.FC<PrototypeBannerProps> = ({
  onResetDemo,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
      <div className="flex items-center gap-2">
        <ShieldAlert size={16} />
        <span>
          Independent student prototype — fictional data, not connected to BMO.
        </span>
      </div>

      <button
        onClick={onResetDemo}
        className="inline-flex items-center gap-1.5 font-semibold hover:underline"
      >
        <RotateCcw size={13} />
        Reset Demo
      </button>
    </div>
  );
};
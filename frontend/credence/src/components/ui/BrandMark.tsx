import * as React from 'react';
import { cn } from '@/utils/index';

interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ compact = false, className }) => {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent/90 to-indigo/90 shadow-[0_0_20px_-6px_rgba(34,211,238,0.65)]">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 text-slate-950" fill="none">
          <path
            d="M17.5 7.5A7 7 0 1 0 17.5 16.5"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="16.5" cy="12" r="2" fill="currentColor" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-[0.06em] text-ink">CREDENCE</span>
          <span className="text-[10px] font-medium tracking-[0.12em] text-ink-muted uppercase mt-0.5">
            Risk Intelligence
          </span>
        </div>
      )}
    </div>
  );
};

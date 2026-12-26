import * as React from 'react';
import { cn } from '@/utils/index';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  dot?: boolean;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  dot = false,
  className,
  children,
  ...props
}) => {
  const variants: Record<NonNullable<BadgeProps['variant']>, string> = {
    default: 'bg-white/[0.06] text-ink-secondary border-border-strong',
    neutral: 'bg-slate-800/70 text-slate-300 border-slate-700/70',
    success: 'bg-safe/10 text-emerald-300 border-safe/25',
    warning: 'bg-warn/10 text-amber-300 border-warn/25',
    danger: 'bg-risk/10 text-rose-300 border-risk/25',
    info: 'bg-accent/10 text-cyan-300 border-accent/25',
  };

  const dotColors: Record<NonNullable<BadgeProps['variant']>, string> = {
    default: 'bg-slate-400',
    neutral: 'bg-slate-400',
    success: 'bg-safe',
    warning: 'bg-warn',
    danger: 'bg-risk',
    info: 'bg-accent',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap tracking-wide',
        variants[variant],
        className
      )}
      {...props}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', dotColors[variant])} />}
      {children}
    </span>
  );
};

import * as React from 'react';
import { cn } from '@/utils/index';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, error, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="block text-xs font-medium text-ink-secondary tracking-wide">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            'w-full h-10 px-3.5 rounded-lg bg-surface border border-border-strong text-sm text-ink placeholder:text-ink-muted',
            'focus:outline-none focus:border-accent/70 focus:ring-2 focus:ring-accent/15 transition-colors',
            error && 'border-risk/70 focus:border-risk focus:ring-risk/15',
            className
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs text-rose-400">{error}</p>
        ) : hint ? (
          <p className="text-xs text-ink-muted">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';

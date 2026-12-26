import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/index';

interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, hint, error, options, placeholder, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="block text-xs font-medium text-ink-secondary tracking-wide">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            className={cn(
              'w-full h-10 appearance-none pl-3.5 pr-9 rounded-lg bg-surface border border-border-strong text-sm text-ink',
              'focus:outline-none focus:border-accent/70 focus:ring-2 focus:ring-accent/15 transition-colors cursor-pointer',
              error && 'border-risk/70 focus:border-risk focus:ring-risk/15',
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="" className="bg-surface text-ink-muted">
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-surface text-ink">
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
        </div>
        {error ? (
          <p className="text-xs text-rose-400">{error}</p>
        ) : hint ? (
          <p className="text-xs text-ink-muted">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Select.displayName = 'Select';

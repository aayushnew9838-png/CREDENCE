import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatPercent(value: number, decimals = 1): string {
  const pct = (Number.isFinite(value) ? value : 0) * 100;
  return `${pct.toFixed(decimals)}%`;
}

export function formatDate(dateString: string): string {
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateString: string): string {
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function humanizeFeatureName(raw: string): string {
  const map: Record<string, string> = {
    person_age: 'Applicant Age',
    person_income: 'Annual Income',
    person_home_ownership: 'Home Ownership',
    person_emp_length: 'Employment Length',
    loan_intent: 'Loan Purpose',
    loan_grade: 'Loan Grade',
    loan_amnt: 'Loan Amount',
    loan_int_rate: 'Interest Rate',
    loan_percent_income: 'Loan-to-Income Ratio',
    cb_person_default_on_file: 'Prior Default on File',
    cb_person_cred_hist_length: 'Credit History Length',
  };

  const cleaned = raw.replace(/^(num__|cat__)/, '');
  if (map[cleaned]) return map[cleaned];

  // One-hot encoded names like person_home_ownership_RENT
  for (const [key, label] of Object.entries(map)) {
    if (cleaned.startsWith(key + '_')) {
      const val = cleaned.slice(key.length + 1).replace(/_/g, ' ');
      return `${label} (${val})`;
    }
  }

  return cleaned
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

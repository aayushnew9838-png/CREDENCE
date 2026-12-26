export interface LoanApplication {
  person_age: number;
  person_income: number;
  person_home_ownership: string;
  person_emp_length: number;
  loan_intent: string;
  loan_grade: string;
  loan_amnt: number;
  loan_int_rate: number;
  loan_percent_income: number;
  cb_person_default_on_file: string;
  cb_person_cred_hist_length: number;
}

export interface PredictionResponse {
  default_probability: number;
  default_prediction: number;
  threshold: number;
  Result: string;
  explanation?: any;
}

export interface ApplicationRecord {
  id: number;
  applicant_name: string;
  application_data: LoanApplication;
  prediction_result: PredictionResponse;
  created_at: string;
}

export interface Transaction {
  date: string;
  description: string;
  amount: number;
  type: 'credit' | 'debit';
  category?: string;
  confidence?: number;
}

export interface ExtractedFinancials {
  total_credits: number;
  total_debits: number;
  avg_monthly_income: number;
  income_consistency: number;
  avg_balance: number;
  min_balance: number;
  monthly_expenditure: number;
  recurring_expenses: Array<{ name: string; amount: number }>;
  salary_credits: Array<{ date: string; amount: number; source: string }>;
  cash_flow_trend: Array<{ month: string; in: number; out: number }>;
  transactions: Transaction[];
}

export interface DashboardStats {
  total_applications: number;
  high_risk_applications: number;
  low_risk_applications: number;
  average_default_probability: number;
  applications_pending_review: number;
}

export type RiskLevel = 'Low Risk' | 'High Risk';

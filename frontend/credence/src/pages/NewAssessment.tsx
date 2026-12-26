import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  CreditCard,
  Upload,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  X,
  AlertCircle,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { predictionApi, documentApi } from '@/services/api';
import { formatCurrency, formatPercent } from '@/utils/index';
import type { LoanApplication } from '@/types/index';

const STEPS = [
  { id: 'applicant', label: 'Applicant', icon: User },
  { id: 'loan', label: 'Loan Terms', icon: CreditCard },
  { id: 'documents', label: 'Documents', icon: Upload },
  { id: 'review', label: 'Review & Score', icon: CheckCircle2 },
] as const;

const HOME_OPTIONS = [
  { label: 'Rent', value: 'RENT' },
  { label: 'Mortgage', value: 'MORTGAGE' },
  { label: 'Own', value: 'OWN' },
  { label: 'Other', value: 'OTHER' },
];

const INTENT_OPTIONS = [
  { label: 'Personal', value: 'PERSONAL' },
  { label: 'Education', value: 'EDUCATION' },
  { label: 'Medical', value: 'MEDICAL' },
  { label: 'Venture / Business', value: 'VENTURE' },
  { label: 'Home Improvement', value: 'HOMEIMPROVEMENT' },
  { label: 'Debt Consolidation', value: 'DEBTCONSOLIDATION' },
];

const GRADE_OPTIONS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((g) => ({
  label: `Grade ${g}`,
  value: g,
}));

const DEFAULT_OPTIONS = [
  { label: 'No prior default', value: 'N' },
  { label: 'Yes — prior default on file', value: 'Y' },
];

interface UploadedDoc {
  filename: string;
  size: number;
  status: 'processed' | 'error';
  extracted?: any;
  error?: string;
}

export const NewAssessment: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = React.useState(0);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [uploading, setUploading] = React.useState(false);
  const [dragActive, setDragActive] = React.useState(false);
  const [documents, setDocuments] = React.useState<UploadedDoc[]>([]);

  const [form, setForm] = React.useState({
    person_age: '',
    person_income: '',
    person_home_ownership: 'RENT',
    person_emp_length: '',
    loan_intent: 'PERSONAL',
    loan_grade: 'B',
    loan_amnt: '',
    loan_int_rate: '',
    cb_person_default_on_file: 'N',
    cb_person_cred_hist_length: '',
  });

  const incomeNum = parseFloat(form.person_income) || 0;
  const loanNum = parseFloat(form.loan_amnt) || 0;
  const ltiRatio = incomeNum > 0 && loanNum > 0 ? loanNum / incomeNum : 0;

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const fillExample = () => {
    setForm({
      person_age: '31',
      person_income: '72000',
      person_home_ownership: 'RENT',
      person_emp_length: '5',
      loan_intent: 'DEBTCONSOLIDATION',
      loan_grade: 'C',
      loan_amnt: '18500',
      loan_int_rate: '12.9',
      cb_person_default_on_file: 'N',
      cb_person_cred_hist_length: '6',
    });
    setErrors({});
  };

  const validateStep = (idx: number): boolean => {
    const next: Record<string, string> = {};
    if (idx === 0) {
      const age = parseInt(form.person_age, 10);
      const emp = parseFloat(form.person_emp_length);
      if (!age || age < 18 || age > 100) next.person_age = 'Enter a valid age (18–100).';
      if (!incomeNum || incomeNum <= 0) next.person_income = 'Annual income must be greater than 0.';
      if (!form.person_home_ownership) next.person_home_ownership = 'Select home ownership.';
      if (form.person_emp_length === '' || Number.isNaN(emp) || emp < 0 || emp > 60) {
        next.person_emp_length = 'Enter employment years (0–60).';
      }
    }
    if (idx === 1) {
      const rate = parseFloat(form.loan_int_rate);
      const cred = parseInt(form.cb_person_cred_hist_length, 10);
      if (!loanNum || loanNum <= 0) next.loan_amnt = 'Loan amount must be greater than 0.';
      if (form.loan_int_rate === '' || Number.isNaN(rate) || rate <= 0 || rate > 40) {
        next.loan_int_rate = 'Enter a valid interest rate (0–40%).';
      }
      if (!form.loan_intent) next.loan_intent = 'Select a loan purpose.';
      if (!form.loan_grade) next.loan_grade = 'Select a loan grade.';
      if (form.cb_person_cred_hist_length === '' || Number.isNaN(cred) || cred < 0 || cred > 60) {
        next.cb_person_cred_hist_length = 'Enter credit history years (0–60).';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const handleBack = () => {
    setSubmitError(null);
    setStep((s) => Math.max(s - 1, 0));
  };

  const processFile = async (file: File) => {
    setUploading(true);
    try {
      const res = await documentApi.upload(file);
      setDocuments((prev) => [
        ...prev,
        {
          filename: file.name,
          size: file.size,
          status: 'processed',
          extracted: res.data?.extracted_financials,
        },
      ]);
    } catch (err: any) {
      setDocuments((prev) => [
        ...prev,
        {
          filename: file.name,
          size: file.size,
          status: 'error',
          error: err?.response?.data?.detail || 'Failed to parse document.',
        },
      ]);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleSubmit = async () => {
    if (!validateStep(0)) {
      setStep(0);
      return;
    }
    if (!validateStep(1)) {
      setStep(1);
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    const payload: LoanApplication = {
      person_age: parseInt(form.person_age, 10),
      person_income: incomeNum,
      person_home_ownership: form.person_home_ownership,
      person_emp_length: parseFloat(form.person_emp_length),
      loan_intent: form.loan_intent,
      loan_grade: form.loan_grade,
      loan_amnt: loanNum,
      loan_int_rate: parseFloat(form.loan_int_rate),
      loan_percent_income: Number((loanNum / incomeNum).toFixed(4)),
      cb_person_default_on_file: form.cb_person_default_on_file,
      cb_person_cred_hist_length: parseInt(form.cb_person_cred_hist_length, 10),
    };

    try {
      const res = await predictionApi.predict(payload);
      const prediction = res.data;
      const recordId = prediction?.application_id ?? 'latest';
      navigate(`/app/result/${recordId}`, {
        state: {
          applicationData: payload,
          prediction,
          id: recordId,
          documents: documents.filter((d) => d.status === 'processed'),
        },
      });
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.detail ||
          'Prediction request failed. Check that the FastAPI backend is running and reachable.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const latestExtracted = documents.find((d) => d.status === 'processed' && d.extracted)?.extracted;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="New Assessment"
        title="Credit Risk Underwriting Wizard"
        description="Submit applicant profile, loan structure, and optional statements to score default probability."
        actions={
          <Button variant="outline" size="sm" onClick={fillExample}>
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Fill Sample Profile
          </Button>
        }
      />

      {/* Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {STEPS.map((s, idx) => {
          const isCurrent = idx === step;
          const isDone = idx < step;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (idx <= step || validateStep(step)) setStep(idx);
              }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                isCurrent
                  ? 'bg-accent/10 border-accent/40 text-ink'
                  : isDone
                  ? 'bg-card border-border-strong text-ink-secondary hover:border-slate-500/40'
                  : 'bg-surface/60 border-border text-ink-muted hover:text-ink-secondary'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-mono font-semibold ${
                  isCurrent
                    ? 'bg-accent text-slate-950'
                    : isDone
                    ? 'bg-safe/15 text-emerald-400 border border-safe/30'
                    : 'bg-white/[0.04] text-ink-muted'
                }`}
              >
                {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : `0${idx + 1}`}
              </span>
              <span className="text-xs sm:text-[13px] font-medium truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main 2-column grid */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <Card padding="lg">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-6"
              >
                {step === 0 && (
                  <>
                    <div className="space-y-1">
                      <h2 className="text-lg font-semibold text-ink">Applicant Profile</h2>
                      <p className="text-xs text-ink-secondary">
                        Personal stability indicators required by the credit risk model.
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input
                        label="Applicant Age"
                        type="number"
                        min={18}
                        max={100}
                        placeholder="e.g. 31"
                        value={form.person_age}
                        onChange={(e) => updateField('person_age', e.target.value)}
                        error={errors.person_age}
                      />
                      <Input
                        label="Annual Income (USD)"
                        type="number"
                        min={1}
                        step="100"
                        placeholder="e.g. 72000"
                        value={form.person_income}
                        onChange={(e) => updateField('person_income', e.target.value)}
                        error={errors.person_income}
                      />
                      <Select
                        label="Home Ownership"
                        options={HOME_OPTIONS}
                        value={form.person_home_ownership}
                        onChange={(e) => updateField('person_home_ownership', e.target.value)}
                        error={errors.person_home_ownership}
                      />
                      <Input
                        label="Employment Length (Years)"
                        type="number"
                        min={0}
                        max={60}
                        step="0.5"
                        placeholder="e.g. 5"
                        value={form.person_emp_length}
                        onChange={(e) => updateField('person_emp_length', e.target.value)}
                        error={errors.person_emp_length}
                      />
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <div className="space-y-1">
                      <h2 className="text-lg font-semibold text-ink">Loan Terms &amp; Credit History</h2>
                      <p className="text-xs text-ink-secondary">
                        Requested facility details and bureau-reported credit attributes.
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input
                        label="Loan Amount (USD)"
                        type="number"
                        min={100}
                        step="500"
                        placeholder="e.g. 18500"
                        value={form.loan_amnt}
                        onChange={(e) => updateField('loan_amnt', e.target.value)}
                        error={errors.loan_amnt}
                      />
                      <Input
                        label="Interest Rate (%)"
                        type="number"
                        min={0.1}
                        max={40}
                        step="0.1"
                        placeholder="e.g. 12.9"
                        value={form.loan_int_rate}
                        onChange={(e) => updateField('loan_int_rate', e.target.value)}
                        error={errors.loan_int_rate}
                      />
                      <Select
                        label="Loan Purpose"
                        options={INTENT_OPTIONS}
                        value={form.loan_intent}
                        onChange={(e) => updateField('loan_intent', e.target.value)}
                        error={errors.loan_intent}
                      />
                      <Select
                        label="Loan Grade"
                        options={GRADE_OPTIONS}
                        value={form.loan_grade}
                        onChange={(e) => updateField('loan_grade', e.target.value)}
                        error={errors.loan_grade}
                      />
                      <Select
                        label="Prior Default on File"
                        options={DEFAULT_OPTIONS}
                        value={form.cb_person_default_on_file}
                        onChange={(e) => updateField('cb_person_default_on_file', e.target.value)}
                      />
                      <Input
                        label="Credit History Length (Years)"
                        type="number"
                        min={0}
                        max={60}
                        placeholder="e.g. 6"
                        value={form.cb_person_cred_hist_length}
                        onChange={(e) => updateField('cb_person_cred_hist_length', e.target.value)}
                        error={errors.cb_person_cred_hist_length}
                      />
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div className="space-y-1">
                      <h2 className="text-lg font-semibold text-ink">Financial Documents (Optional)</h2>
                      <p className="text-xs text-ink-secondary">
                        Upload PDF bank statements or CSV exports to inspect cash-flow signals alongside your application. Bureau fields are never inferred from bank statements.
                      </p>
                    </div>

                    <label
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragActive(true);
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={handleDrop}
                      className={`relative flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center cursor-pointer transition-colors ${
                        dragActive
                          ? 'border-accent bg-accent/5'
                          : 'border-border-strong bg-surface/60 hover:border-slate-500/60'
                      }`}
                    >
                      <input
                        type="file"
                        accept=".pdf,.csv"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) processFile(file);
                          e.target.value = '';
                        }}
                      />
                      <div className="h-10 w-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mb-3">
                        <Upload className="h-4 w-4" />
                      </div>
                      <p className="text-sm font-medium text-ink">
                        {uploading ? 'Parsing document…' : 'Drop a PDF or CSV statement here'}
                      </p>
                      <p className="text-xs text-ink-muted mt-1">
                        or click to browse · Processed server-side via pdfplumber / pandas
                      </p>
                    </label>

                    {documents.length > 0 && (
                      <div className="space-y-2.5">
                        {documents.map((doc, idx) => (
                          <div
                            key={`${doc.filename}-${idx}`}
                            className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-surface border border-border"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <FileText className="h-4 w-4 text-accent shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-ink truncate">{doc.filename}</p>
                                <p className="text-[11px] font-mono text-ink-muted">
                                  {(doc.size / 1024).toFixed(1)} KB
                                  {doc.error ? ` · ${doc.error}` : ''}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <Badge variant={doc.status === 'processed' ? 'success' : 'danger'} dot>
                                {doc.status}
                              </Badge>
                              <button
                                type="button"
                                onClick={() =>
                                  setDocuments((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="p-1 text-ink-muted hover:text-ink cursor-pointer"
                                aria-label="Remove file"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {latestExtracted && (
                      <div className="rounded-xl bg-surface border border-border p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-ink">Extracted Summary</span>
                          <Badge variant="info">Review recommended</Badge>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                          <div>
                            <p className="text-ink-muted">Total Credits</p>
                            <p className="font-mono font-medium text-ink mt-0.5">
                              {latestExtracted.total_credits != null
                                ? formatCurrency(latestExtracted.total_credits)
                                : '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-ink-muted">Total Debits</p>
                            <p className="font-mono font-medium text-ink mt-0.5">
                              {latestExtracted.total_debits != null
                                ? formatCurrency(latestExtracted.total_debits)
                                : '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-ink-muted">Avg Monthly Income</p>
                            <p className="font-mono font-medium text-ink mt-0.5">
                              {latestExtracted.avg_monthly_income != null
                                ? formatCurrency(latestExtracted.avg_monthly_income)
                                : '—'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {step === 3 && (
                  <>
                    <div className="space-y-1">
                      <h2 className="text-lg font-semibold text-ink">Review &amp; Run Prediction</h2>
                      <p className="text-xs text-ink-secondary">
                        Confirm all 11 model input features before calling <code className="font-mono text-accent">POST /predict</code>.
                      </p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      {[
                        ['Age', form.person_age ? `${form.person_age} yrs` : '—'],
                        ['Annual Income', incomeNum ? formatCurrency(incomeNum) : '—'],
                        ['Home Ownership', form.person_home_ownership],
                        ['Employment Length', form.person_emp_length ? `${form.person_emp_length} yrs` : '—'],
                        ['Loan Amount', loanNum ? formatCurrency(loanNum) : '—'],
                        ['Interest Rate', form.loan_int_rate ? `${form.loan_int_rate}%` : '—'],
                        ['Loan Purpose', form.loan_intent],
                        ['Loan Grade', `Grade ${form.loan_grade}`],
                        ['Loan-to-Income Ratio', ltiRatio ? formatPercent(ltiRatio, 1) : '—'],
                        ['Prior Default', form.cb_person_default_on_file === 'Y' ? 'Yes' : 'No'],
                        ['Credit History', form.cb_person_cred_hist_length ? `${form.cb_person_cred_hist_length} yrs` : '—'],
                        ['Documents Attached', `${documents.filter((d) => d.status === 'processed').length}`],
                      ].map(([label, val]) => (
                        <div
                          key={label}
                          className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-surface border border-border"
                        >
                          <span className="text-ink-muted">{label}</span>
                          <span className="font-mono font-medium text-ink">{val}</span>
                        </div>
                      ))}
                    </div>

                    {submitError && (
                      <div className="flex items-start gap-2.5 rounded-lg border border-risk/30 bg-risk/10 px-4 py-3 text-xs text-rose-200">
                        <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                        <span>{submitError}</span>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Footer Controls */}
            <div className="mt-8 pt-5 border-t border-border flex items-center justify-between gap-3">
              <Button variant="outline" onClick={handleBack} disabled={step === 0 || isSubmitting}>
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>

              {step < STEPS.length - 1 ? (
                <Button variant="primary" onClick={handleNext}>
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button variant="primary" onClick={handleSubmit} isLoading={isSubmitting}>
                  {isSubmitting ? 'Scoring Application…' : 'Predict Default Risk'}
                  {!isSubmitting && <ArrowRight className="h-4 w-4" />}
                </Button>
              )}
            </div>
          </Card>
        </div>

        {/* Live Summary Rail */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-mono uppercase tracking-[0.12em] text-ink-muted">
                Live Ratio Check
              </p>
              <Badge variant={ltiRatio > 0.35 ? 'warning' : ltiRatio > 0 ? 'success' : 'neutral'}>
                {ltiRatio > 0.35 ? 'Elevated' : ltiRatio > 0 ? 'Healthy' : 'Pending'}
              </Badge>
            </div>

            <div>
              <p className="text-xs text-ink-secondary">Loan-to-Income Ratio</p>
              <p className="font-mono text-3xl font-semibold text-ink tabular-nums mt-1">
                {ltiRatio > 0 ? formatPercent(ltiRatio, 1) : '—'}
              </p>
              <p className="text-[11px] font-mono text-ink-muted mt-1">
                loan_amnt / person_income
              </p>
            </div>

            <div className="h-1.5 rounded-full bg-surface overflow-hidden border border-border">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  ltiRatio > 0.45 ? 'bg-risk' : ltiRatio > 0.3 ? 'bg-warn' : 'bg-safe'
                }`}
                style={{ width: `${Math.min(ltiRatio * 100, 100)}%` }}
              />
            </div>

            <div className="pt-3 border-t border-border space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-muted">Loan Requested</span>
                <span className="font-mono text-ink">{loanNum ? formatCurrency(loanNum) : '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Annual Income</span>
                <span className="font-mono text-ink">{incomeNum ? formatCurrency(incomeNum) : '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Model Threshold</span>
                <span className="font-mono text-accent">35.0%</span>
              </div>
            </div>
          </Card>

          <Card className="space-y-2 bg-surface/60">
            <p className="text-xs font-semibold text-ink">Decision-Support Notice</p>
            <p className="text-[12px] text-ink-secondary leading-relaxed">
              Predictions are statistical estimates from the trained RandomForest pipeline and must be reviewed by a qualified underwriter before any lending action.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

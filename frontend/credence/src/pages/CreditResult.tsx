import * as React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileDown,
  GitBranch,
  ArrowLeft,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { applicationApi, reportApi } from '@/services/api';
import { formatCurrency, formatPercent, humanizeFeatureName } from '@/utils/index';
import type { LoanApplication, PredictionResponse } from '@/types/index';

export const CreditResult: React.FC = () => {
  const { id } = useParams();
  const location = useLocation();
  const navState = location.state as {
    applicationData?: LoanApplication;
    prediction?: PredictionResponse;
    id?: number | string;
  } | null;

  const [applicationData, setApplicationData] = React.useState<LoanApplication | null>(
    navState?.applicationData ?? null
  );
  const [prediction, setPrediction] = React.useState<PredictionResponse | null>(
    navState?.prediction ?? null
  );
  const [loading, setLoading] = React.useState(!navState?.prediction);
  const [downloading, setDownloading] = React.useState(false);

  React.useEffect(() => {
    if (navState?.prediction && navState?.applicationData) {
      setLoading(false);
      return;
    }
    let active = true;
    applicationApi
      .getAll()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : [];
        const match =
          id && id !== 'latest'
            ? list.find((r: any) => String(r.id) === String(id))
            : list[list.length - 1];
        if (match) {
          setApplicationData(match.application_data);
          setPrediction(match.prediction_result);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, navState]);

  const handleDownloadPdf = async () => {
    if (!applicationData) return;
    setDownloading(true);
    try {
      const res = await reportApi.generate(applicationData);
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `credence-assessment-${id ?? 'report'}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Report generation failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 rounded-full border-2 border-border-strong border-t-accent animate-spin" />
        <p className="text-sm text-ink-secondary">Loading assessment…</p>
      </div>
    );
  }

  if (!prediction || !applicationData) {
    return (
      <Card padding="lg" className="text-center py-16 space-y-4">
        <p className="text-base font-medium text-ink">No assessment found for ID “{id}”.</p>
        <p className="text-sm text-ink-secondary">
          Run a new credit assessment to view a live probability score and explanation.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/app/assessment">
            <Button>New Assessment</Button>
          </Link>
          <Link to="/app/dashboard">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const prob = prediction.default_probability ?? 0;
  const threshold = prediction.threshold ?? 0.35;
  const isHighRisk = prediction.default_prediction === 1;
  const delta = prob - threshold;
  const circumference = 2 * Math.PI * 76;
  const strokeOffset = circumference * (1 - Math.max(0, Math.min(1, prob)));

  const contributions: any[] = prediction.explanation?.contributions ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Assessment #${id ?? 'Live'}`}
        title="Credit Risk Decision Summary"
        description="Predicted default probability evaluated against the model’s optimized decision threshold."
        actions={
          <>
            <Link to="/app/dashboard">
              <Button variant="outline" size="md">
                <ArrowLeft className="h-4 w-4" />
                Dashboard
              </Button>
            </Link>
            <Button variant="secondary" size="md" onClick={handleDownloadPdf} isLoading={downloading}>
              <FileDown className="h-4 w-4" />
              Download PDF
            </Button>
          </>
        }
      />

      {/* Signature Gauge + Classification Card */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card padding="lg" className="lg:col-span-7 flex flex-col sm:flex-row items-center gap-8">
          <div className="relative h-52 w-52 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
              <circle
                cx="90"
                cy="90"
                r="76"
                stroke="rgba(148,163,184,0.12)"
                strokeWidth="12"
                fill="none"
              />
              <motion.circle
                cx="90"
                cy="90"
                r="76"
                stroke={isHighRisk ? '#f43f5e' : '#10b981'}
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: strokeOffset }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-4xl font-semibold text-ink tabular-nums">
                {(prob * 100).toFixed(1)}%
              </span>
              <span className="text-[11px] font-mono uppercase tracking-[0.1em] text-ink-muted mt-1">
                Default Prob.
              </span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-5">
            <div className="space-y-2">
              <Badge variant={isHighRisk ? 'danger' : 'success'} dot className="text-xs px-3 py-1">
                {isHighRisk ? <ShieldAlert className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                {prediction.Result.toUpperCase()}
              </Badge>
              <p className="text-sm text-ink-secondary leading-relaxed">
                This application scored{' '}
                <span className="font-mono font-semibold text-ink">
                  {Math.abs(delta * 100).toFixed(1)} pts {delta >= 0 ? 'above' : 'below'}
                </span>{' '}
                the model classification threshold of{' '}
                <span className="font-mono font-semibold text-ink">{(threshold * 100).toFixed(1)}%</span>.
              </p>
            </div>

            {/* Linear threshold scale */}
            <div className="space-y-2">
              <div className="relative h-2.5 w-full rounded-full bg-surface border border-border">
                <div
                  className={`h-full rounded-full ${isHighRisk ? 'bg-risk' : 'bg-safe'}`}
                  style={{ width: `${Math.min(prob * 100, 100)}%` }}
                />
                <div
                  className="absolute -top-1.5 -bottom-1.5 w-0.5 bg-ink"
                  style={{ left: `${threshold * 100}%` }}
                  title={`Threshold: ${(threshold * 100).toFixed(1)}%`}
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-ink-muted">
                <span>0%</span>
                <span className="text-ink-secondary">Cutoff {(threshold * 100).toFixed(0)}%</span>
                <span>100%</span>
              </div>
            </div>

            <div className="pt-1">
              <Link
                to="/app/explainability"
                state={{ applicationData, prediction, id }}
              >
                <Button variant="primary" size="md">
                  <GitBranch className="h-4 w-4" />
                  Inspect Full Explainability
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {/* Key Metrics */}
        <Card padding="lg" className="lg:col-span-5 space-y-4">
          <h2 className="text-sm font-semibold text-ink">Scoring Breakdown</h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-lg bg-surface border border-border">
              <p className="text-ink-muted">Loan Amount</p>
              <p className="font-mono text-base font-semibold text-ink mt-1 tabular-nums">
                {formatCurrency(applicationData.loan_amnt)}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-surface border border-border">
              <p className="text-ink-muted">Annual Income</p>
              <p className="font-mono text-base font-semibold text-ink mt-1 tabular-nums">
                {formatCurrency(applicationData.person_income)}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-surface border border-border">
              <p className="text-ink-muted">Loan-to-Income</p>
              <p className="font-mono text-base font-semibold text-ink mt-1 tabular-nums">
                {formatPercent(applicationData.loan_percent_income, 1)}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-surface border border-border">
              <p className="text-ink-muted">Interest Rate</p>
              <p className="font-mono text-base font-semibold text-ink mt-1 tabular-nums">
                {applicationData.loan_int_rate.toFixed(2)}%
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-surface border border-border">
              <p className="text-ink-muted">Grade / Purpose</p>
              <p className="font-mono text-sm font-semibold text-ink mt-1 truncate">
                {applicationData.loan_grade} · {applicationData.loan_intent}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-surface border border-border">
              <p className="text-ink-muted">Prior Default</p>
              <p className="font-mono text-sm font-semibold text-ink mt-1">
                {applicationData.cb_person_default_on_file === 'Y' ? 'Yes (Y)' : 'No (N)'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Top Feature Drivers */}
      {contributions.length > 0 && (
        <Card padding="lg" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-ink">Top Factors Influencing This Score</h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Method: {prediction.explanation?.method ?? 'Model attribution'}
              </p>
            </div>
            <Link
              to="/app/explainability"
              state={{ applicationData, prediction, id }}
              className="text-xs font-medium text-accent hover:underline"
            >
              Open Explainability Studio →
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            {contributions.slice(0, 6).map((c: any) => {
              const val = typeof c.contribution === 'number' ? c.contribution : c.importance ?? 0;
              const isRiskUp = val >= 0;
              return (
                <div
                  key={c.feature}
                  className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-surface border border-border"
                >
                  <span className="text-xs font-medium text-ink truncate">
                    {humanizeFeatureName(c.feature)}
                  </span>
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      typeof c.contribution === 'number'
                        ? isRiskUp
                          ? 'text-rose-400'
                          : 'text-emerald-400'
                        : 'text-accent'
                    }`}
                  >
                    {typeof c.contribution === 'number'
                      ? `${isRiskUp ? '+' : ''}${(val * 100).toFixed(2)}%`
                      : `${(val * 100).toFixed(2)}%`}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface/60 px-4 py-3.5 text-xs text-ink-secondary">
        <AlertTriangle className="h-4 w-4 text-warn shrink-0 mt-0.5" />
        <p>
          <strong className="text-ink">Decision-Support Estimate:</strong> This prediction is generated by a machine learning model and is not a legally compliant automated lending decision. Always apply human review and verified credit bureau checks.
        </p>
      </div>
    </div>
  );
};

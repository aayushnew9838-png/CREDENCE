import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Users,
  ShieldAlert,
  ShieldCheck,
  Activity,
  PlusCircle,
  ArrowUpRight,
  Database,
  Sparkles,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { applicationApi } from '@/services/api';
import { formatCurrency, formatDate, formatPercent } from '@/utils/index';
import type { ApplicationRecord } from '@/types/index';

const DEMO_SERIES = [
  { label: 'W1', count: 14, avgProb: 26 },
  { label: 'W2', count: 21, avgProb: 31 },
  { label: 'W3', count: 18, avgProb: 24 },
  { label: 'W4', count: 28, avgProb: 33 },
  { label: 'W5', count: 24, avgProb: 29 },
  { label: 'W6', count: 32, avgProb: 27 },
];

const DEMO_RECORDS: ApplicationRecord[] = [
  {
    id: 1,
    applicant_name: 'Sample — Debt Consolidation',
    application_data: {
      person_age: 29,
      person_income: 58000,
      person_home_ownership: 'RENT',
      person_emp_length: 3,
      loan_intent: 'DEBTCONSOLIDATION',
      loan_grade: 'C',
      loan_amnt: 16500,
      loan_int_rate: 13.8,
      loan_percent_income: 0.284,
      cb_person_default_on_file: 'N',
      cb_person_cred_hist_length: 5,
    },
    prediction_result: {
      default_probability: 0.44,
      default_prediction: 1,
      threshold: 0.35,
      Result: 'High Risk',
    },
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 2,
    applicant_name: 'Sample — Education Loan',
    application_data: {
      person_age: 34,
      person_income: 96000,
      person_home_ownership: 'MORTGAGE',
      person_emp_length: 8,
      loan_intent: 'EDUCATION',
      loan_grade: 'A',
      loan_amnt: 12000,
      loan_int_rate: 7.5,
      loan_percent_income: 0.125,
      cb_person_default_on_file: 'N',
      cb_person_cred_hist_length: 10,
    },
    prediction_result: {
      default_probability: 0.09,
      default_prediction: 0,
      threshold: 0.35,
      Result: 'Low Risk',
    },
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 3,
    applicant_name: 'Sample — Home Improvement',
    application_data: {
      person_age: 41,
      person_income: 112000,
      person_home_ownership: 'OWN',
      person_emp_length: 11,
      loan_intent: 'HOMEIMPROVEMENT',
      loan_grade: 'B',
      loan_amnt: 22000,
      loan_int_rate: 10.2,
      loan_percent_income: 0.196,
      cb_person_default_on_file: 'N',
      cb_person_cred_hist_length: 14,
    },
    prediction_result: {
      default_probability: 0.14,
      default_prediction: 0,
      threshold: 0.35,
      Result: 'Low Risk',
    },
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-elevated border border-border-strong px-3 py-2 text-xs shadow-xl">
      <p className="font-mono text-ink-muted mb-1">{label}</p>
      {payload.map((entry: any) => (
        <p key={entry.name} className="font-mono text-ink flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} />
          <span className="text-ink-secondary">{entry.name}:</span>
          <span className="font-semibold">{entry.value}</span>
        </p>
      ))}
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const [records, setRecords] = React.useState<ApplicationRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [demoMode, setDemoMode] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    applicationApi
      .getAll()
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res.data) ? res.data : [];
        setRecords(rows.sort((a, b) => (b.id ?? 0) - (a.id ?? 0)));
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to reach backend API. Verify FastAPI is running.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const displayRecords = demoMode ? DEMO_RECORDS : records;
  const total = displayRecords.length;
  const highRisk = displayRecords.filter((r) => r.prediction_result?.default_prediction === 1).length;
  const lowRisk = total - highRisk;
  const avgProb =
    total > 0
      ? displayRecords.reduce((sum, r) => sum + (r.prediction_result?.default_probability ?? 0), 0) /
        total
      : 0;

  const pieData = [
    { name: 'Low Risk', value: lowRisk, color: '#10b981' },
    { name: 'High Risk', value: highRisk, color: '#f43f5e' },
  ];

  const trendData = React.useMemo(() => {
    if (demoMode) return DEMO_SERIES;
    if (records.length === 0) return [];
    return [...records]
      .reverse()
      .slice(-10)
      .map((r, i) => ({
        label: `#${r.id ?? i + 1}`,
        avgProb: Number(((r.prediction_result?.default_probability ?? 0) * 100).toFixed(1)),
      }));
  }, [demoMode, records]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Portfolio Overview"
        title="Credit Risk Command Center"
        description={
          demoMode
            ? 'Viewing clearly labeled sample records for preview purposes.'
            : 'Live telemetry computed from persisted ML assessments in SQLite.'
        }
        actions={
          <>
            <Button
              variant={demoMode ? 'secondary' : 'outline'}
              size="md"
              onClick={() => setDemoMode((d) => !d)}
            >
              {demoMode ? <Database className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
              {demoMode ? 'Show Live Data' : 'Preview Sample'}
            </Button>
            <Link to="/app/assessment">
              <Button variant="primary" size="md">
                <PlusCircle className="h-4 w-4" />
                New Assessment
              </Button>
            </Link>
          </>
        }
      />

      {error && !demoMode && (
        <div className="rounded-lg border border-warn/30 bg-warn/10 px-4 py-3 text-xs text-amber-200 flex items-center justify-between gap-4">
          <span>{error}</span>
          <Button variant="ghost" size="sm" onClick={() => setDemoMode(true)}>
            Switch to Sample Preview
          </Button>
        </div>
      )}

      {demoMode && (
        <div className="rounded-lg border border-accent/25 bg-accent/5 px-4 py-2.5 text-xs text-cyan-200 flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-accent shrink-0" />
          <span>
            <strong>Sample Mode:</strong> Data shown below is illustrative only and does not represent live predictions.
          </span>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Total Assessments</span>
            <div className="h-8 w-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="font-mono text-3xl font-semibold text-ink tabular-nums">
            {loading && !demoMode ? '—' : total}
          </p>
          <p className="text-[11px] text-ink-muted">
            {demoMode ? 'Sample records loaded' : 'Persisted in credence.db'}
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Low Risk</span>
            <div className="h-8 w-8 rounded-lg bg-safe/10 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="font-mono text-3xl font-semibold text-emerald-400 tabular-nums">
            {loading && !demoMode ? '—' : lowRisk}
          </p>
          <p className="text-[11px] text-ink-muted">
            {total > 0 ? `${Math.round((lowRisk / total) * 100)}% below 0.35 threshold` : 'No records yet'}
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">High Risk</span>
            <div className="h-8 w-8 rounded-lg bg-risk/10 text-rose-400 flex items-center justify-center">
              <ShieldAlert className="h-4 w-4" />
            </div>
          </div>
          <p className="font-mono text-3xl font-semibold text-rose-400 tabular-nums">
            {loading && !demoMode ? '—' : highRisk}
          </p>
          <p className="text-[11px] text-ink-muted">
            {total > 0 ? `${Math.round((highRisk / total) * 100)}% at or above 0.35` : 'No records yet'}
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Avg Default Prob.</span>
            <div className="h-8 w-8 rounded-lg bg-indigo/10 text-indigo-300 flex items-center justify-center">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <p className="font-mono text-3xl font-semibold text-ink tabular-nums">
            {loading && !demoMode ? '—' : total > 0 ? formatPercent(avgProb, 1) : '—'}
          </p>
          <p className="text-[11px] text-ink-muted">Model cutoff: 35.0%</p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-ink">
                {demoMode ? 'Sample Probability Trend (%)' : 'Recent Assessment Probabilities (%)'}
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Predicted default probability per {demoMode ? 'weekly cohort' : 'application'}
              </p>
            </div>
            <Badge variant={demoMode ? 'info' : 'neutral'}>
              {demoMode ? 'Sample' : 'Live'}
            </Badge>
          </div>

          <div className="h-64 w-full">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="probFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 100]}
                    unit="%"
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="avgProb"
                    name="Default Prob %"
                    stroke="#22d3ee"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#probFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center gap-3">
                <p className="text-sm text-ink-secondary">No assessments recorded yet.</p>
                <div className="flex gap-2">
                  <Link to="/app/assessment">
                    <Button size="sm">Run First Assessment</Button>
                  </Link>
                  <Button size="sm" variant="outline" onClick={() => setDemoMode(true)}>
                    Preview Sample
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card className="flex flex-col">
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-ink">Risk Classification Split</h2>
            <p className="text-xs text-ink-muted mt-0.5">Against 0.35 decision boundary</p>
          </div>

          <div className="h-52 w-full">
            {total > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={78}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-ink-muted">
                Waiting for data
              </div>
            )}
          </div>

          <div className="mt-auto pt-4 border-t border-border grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                <span className="h-2 w-2 rounded-full bg-safe" /> Low Risk
              </span>
              <span className="font-mono font-medium text-ink tabular-nums">{lowRisk}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                <span className="h-2 w-2 rounded-full bg-risk" /> High Risk
              </span>
              <span className="font-mono font-medium text-ink tabular-nums">{highRisk}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Applications */}
      <Card padding="none" className="overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink">Recent Assessments</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Click any row to inspect the risk gauge and feature contributions
            </p>
          </div>
          <Link to="/app/applications">
            <Button variant="outline" size="sm">
              View All
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[11px] font-mono uppercase tracking-[0.08em] text-ink-muted border-b border-border bg-surface/60">
                <th className="py-3 px-5 font-medium">ID</th>
                <th className="py-3 px-5 font-medium">Applicant</th>
                <th className="py-3 px-5 font-medium">Purpose</th>
                <th className="py-3 px-5 font-medium text-right">Loan Amt</th>
                <th className="py-3 px-5 font-medium text-right">Income</th>
                <th className="py-3 px-5 font-medium text-right">Prob.</th>
                <th className="py-3 px-5 font-medium">Classification</th>
                <th className="py-3 px-5 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {displayRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 px-5 text-center text-sm text-ink-muted">
                    {loading
                      ? 'Loading assessments…'
                      : 'No assessments yet. Start a new assessment to see live results here.'}
                  </td>
                </tr>
              ) : (
                displayRecords.slice(0, 6).map((row) => {
                  const isHigh = row.prediction_result?.default_prediction === 1;
                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-white/[0.025] transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono text-xs text-ink-muted">
                        #{row.id}
                      </td>
                      <td className="py-3.5 px-5 font-medium text-ink">
                        <Link
                          to={`/app/result/${row.id}`}
                          state={{ applicationData: row.application_data, prediction: row.prediction_result, id: row.id }}
                          className="hover:text-accent transition-colors"
                        >
                          {row.applicant_name}
                        </Link>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-ink-secondary font-mono">
                        {row.application_data?.loan_intent}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono text-ink tabular-nums">
                        {formatCurrency(row.application_data?.loan_amnt ?? 0)}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono text-ink-secondary tabular-nums">
                        {formatCurrency(row.application_data?.person_income ?? 0)}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono font-medium text-ink tabular-nums">
                        {formatPercent(row.prediction_result?.default_probability ?? 0, 1)}
                      </td>
                      <td className="py-3.5 px-5">
                        <Badge variant={isHigh ? 'danger' : 'success'} dot>
                          {row.prediction_result?.Result ?? 'Unknown'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-ink-muted font-mono">
                        {formatDate(row.created_at)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

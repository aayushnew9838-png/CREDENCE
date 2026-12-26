import * as React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Sparkles, Database } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { applicationApi } from '@/services/api';
import { formatCurrency, formatPercent } from '@/utils/index';
import type { ApplicationRecord } from '@/types/index';

const AnalyticsTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-elevated border border-border-strong px-3 py-2 text-xs shadow-xl">
      <p className="font-mono text-ink-muted mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} className="font-mono text-ink">
          {p.name}: <span className="font-semibold">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

const SAMPLE_HIST = [
  { bucket: '0–20%', count: 18 },
  { bucket: '20–35%', count: 12 },
  { bucket: '35–50%', count: 7 },
  { bucket: '50–70%', count: 5 },
  { bucket: '70–100%', count: 3 },
];

const SAMPLE_INTENT = [
  { intent: 'EDUCATION', count: 11 },
  { intent: 'PERSONAL', count: 10 },
  { intent: 'DEBTCONSOL.', count: 9 },
  { intent: 'MEDICAL', count: 6 },
  { intent: 'VENTURE', count: 5 },
  { intent: 'HOMEIMP.', count: 4 },
];

export const RiskAnalytics: React.FC = () => {
  const [records, setRecords] = React.useState<ApplicationRecord[]>([]);
  const [demoMode, setDemoMode] = React.useState(false);

  React.useEffect(() => {
    applicationApi
      .getAll()
      .then((res) => setRecords(Array.isArray(res.data) ? res.data : []))
      .catch(() => setRecords([]));
  }, []);

  const total = records.length;
  const useDemo = demoMode || total === 0;

  const avgLoan =
    total > 0
      ? records.reduce((s, r) => s + (r.application_data?.loan_amnt ?? 0), 0) / total
      : 0;
  const avgIncome =
    total > 0
      ? records.reduce((s, r) => s + (r.application_data?.person_income ?? 0), 0) / total
      : 0;
  const highRate =
    total > 0
      ? records.filter((r) => r.prediction_result?.default_prediction === 1).length / total
      : 0;

  const histData = React.useMemo(() => {
    if (useDemo) return SAMPLE_HIST;
    const buckets = [
      { bucket: '0–20%', min: 0, max: 0.2, count: 0 },
      { bucket: '20–35%', min: 0.2, max: 0.35, count: 0 },
      { bucket: '35–50%', min: 0.35, max: 0.5, count: 0 },
      { bucket: '50–70%', min: 0.5, max: 0.7, count: 0 },
      { bucket: '70–100%', min: 0.7, max: 1.01, count: 0 },
    ];
    for (const r of records) {
      const p = r.prediction_result?.default_probability ?? 0;
      const b = buckets.find((x) => p >= x.min && p < x.max);
      if (b) b.count += 1;
    }
    return buckets.map(({ bucket, count }) => ({ bucket, count }));
  }, [records, useDemo]);

  const intentData = React.useMemo(() => {
    if (useDemo) return SAMPLE_INTENT;
    const counts = new Map<string, number>();
    for (const r of records) {
      const k = r.application_data?.loan_intent ?? 'OTHER';
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([intent, count]) => ({ intent, count }))
      .sort((a, b) => b.count - a.count);
  }, [records, useDemo]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Analytics"
        title="Portfolio Risk Distribution"
        description={
          useDemo
            ? 'Showing clearly labeled illustrative sample distributions.'
            : 'Computed live from persisted assessment records.'
        }
        actions={
          total > 0 ? (
            <Button variant="outline" size="sm" onClick={() => setDemoMode((d) => !d)}>
              {demoMode ? <Database className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
              {demoMode ? 'Show Live Data' : 'Preview Sample'}
            </Button>
          ) : (
            <Badge variant="info">Sample preview</Badge>
          )
        }
      />

      {useDemo && (
        <div className="rounded-lg border border-accent/25 bg-accent/5 px-4 py-2.5 text-xs text-cyan-200 flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-accent shrink-0" />
          <span>
            {total === 0
              ? 'No persisted assessments found yet. Showing sample charts until live records are created.'
              : 'Sample Preview Mode active — toggle above to return to live data.'}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="space-y-1.5">
          <p className="text-xs text-ink-muted">Live Assessments</p>
          <p className="font-mono text-2xl font-semibold text-ink tabular-nums">{total}</p>
        </Card>
        <Card className="space-y-1.5">
          <p className="text-xs text-ink-muted">Avg Loan Requested</p>
          <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
            {total > 0 ? formatCurrency(avgLoan) : '—'}
          </p>
        </Card>
        <Card className="space-y-1.5">
          <p className="text-xs text-ink-muted">Avg Applicant Income</p>
          <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
            {total > 0 ? formatCurrency(avgIncome) : '—'}
          </p>
        </Card>
        <Card className="space-y-1.5">
          <p className="text-xs text-ink-muted">High-Risk Rate</p>
          <p className="font-mono text-2xl font-semibold text-rose-400 tabular-nums">
            {total > 0 ? formatPercent(highRate, 1) : '—'}
          </p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card padding="lg" className="space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-ink">Default Probability Distribution</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Count of applications across risk buckets (cutoff at 35%)
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="bucket" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<AnalyticsTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="count" name="Applications" radius={[6, 6, 0, 0]} barSize={36}>
                  {histData.map((entry, idx) => (
                    <Cell key={entry.bucket} fill={idx < 2 ? '#10b981' : '#f43f5e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="lg" className="space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-ink">Applications by Loan Purpose</h2>
            <p className="text-xs text-ink-muted mt-0.5">Distribution across declared loan intent</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={intentData} layout="vertical" margin={{ top: 4, right: 16, left: 16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="intent" width={108} stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<AnalyticsTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="count" name="Applications" fill="#22d3ee" radius={[0, 6, 6, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

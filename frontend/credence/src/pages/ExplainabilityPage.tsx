import * as React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from 'recharts';
import { Info, ArrowUpRight, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { applicationApi } from '@/services/api';
import { humanizeFeatureName } from '@/utils/index';
import type { ApplicationRecord, LoanApplication, PredictionResponse } from '@/types/index';

const ExplainTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg bg-elevated border border-border-strong px-3 py-2 text-xs shadow-xl">
      <p className="font-medium text-ink">{d.label}</p>
      <p className="font-mono mt-1">
        <span className={d.signed >= 0 ? 'text-rose-400' : 'text-emerald-400'}>
          {d.isSigned
            ? `${d.signed >= 0 ? '+' : ''}${d.signed.toFixed(2)} pts`
            : `${d.absVal.toFixed(2)}% importance`}
        </span>
      </p>
      {d.applicantValue && (
        <p className="text-ink-muted font-mono mt-0.5">Value: {d.applicantValue}</p>
      )}
    </div>
  );
};

export const ExplainabilityPage: React.FC = () => {
  const location = useLocation();
  const navState = location.state as {
    applicationData?: LoanApplication;
    prediction?: PredictionResponse;
    id?: number | string;
  } | null;

  const [records, setRecords] = React.useState<ApplicationRecord[]>([]);
  const [selectedId, setSelectedId] = React.useState<string>(
    navState?.id ? String(navState.id) : ''
  );
  const [loading, setLoading] = React.useState(!navState?.prediction);

  React.useEffect(() => {
    applicationApi
      .getAll()
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        const sorted = [...list].sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
        setRecords(sorted);
        if (!selectedId && sorted.length > 0 && !navState?.prediction) {
          setSelectedId(String(sorted[0].id));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const activeRecord = React.useMemo(() => {
    if (navState?.prediction && (!selectedId || String(navState.id) === selectedId)) {
      return {
        id: navState.id ?? 'live',
        application_data: navState.applicationData,
        prediction_result: navState.prediction,
      };
    }
    return records.find((r) => String(r.id) === selectedId) ?? null;
  }, [navState, records, selectedId]);

  const explanation = activeRecord?.prediction_result?.explanation;
  const rawContribs: any[] = explanation?.contributions ?? [];

  const isSigned = rawContribs.some((c) => typeof c.contribution === 'number');

  const chartData = rawContribs.slice(0, 12).map((c) => {
    const val = typeof c.contribution === 'number' ? c.contribution * 100 : (c.importance ?? 0) * 100;
    return {
      feature: c.feature,
      label: humanizeFeatureName(c.feature),
      signed: Number(val.toFixed(2)),
      absVal: Number(Math.abs(val).toFixed(2)),
      isSigned,
      applicantValue: c.applicant_value != null ? String(c.applicant_value) : undefined,
    };
  });

  const positive = chartData.filter((d) => (isSigned ? d.signed > 0 : true));
  const negative = isSigned ? chartData.filter((d) => d.signed < 0) : [];

  const baseProb =
    typeof explanation?.base_value === 'number' ? explanation.base_value * 100 : null;
  const predProb = activeRecord?.prediction_result?.default_probability != null
    ? activeRecord.prediction_result.default_probability * 100
    : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Explainable AI"
        title="Model Decision Attribution"
        description="Inspect exact applicant-level SHAP contributions from the trained RandomForest pipeline."
        actions={
          records.length > 0 ? (
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="h-10 px-3 rounded-lg bg-surface border border-border-strong text-xs font-mono text-ink focus:outline-none focus:border-accent"
            >
              {records.map((r) => (
                <option key={r.id} value={String(r.id)} className="bg-surface">
                  #{r.id} — {r.prediction_result?.Result} ({((r.prediction_result?.default_probability ?? 0) * 100).toFixed(1)}%)
                </option>
              ))}
            </select>
          ) : (
            <Link to="/app/assessment">
              <Button size="md">
                Run Assessment
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </Link>
          )
        }
      />

      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-border-strong border-t-accent animate-spin" />
        </div>
      ) : !activeRecord || chartData.length === 0 ? (
        <Card padding="lg" className="text-center py-16 space-y-4">
          <AlertCircle className="h-8 w-8 text-ink-muted mx-auto" />
          <p className="text-base font-medium text-ink">No explanation data available yet</p>
          <p className="text-sm text-ink-secondary max-w-md mx-auto">
            Run an assessment in the Credit Risk Wizard to generate real applicant-level SHAP feature contributions from the model.
          </p>
          <Link to="/app/assessment" className="inline-block">
            <Button>Start New Assessment</Button>
          </Link>
        </Card>
      ) : (
        <>
          {/* KPI strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="space-y-1.5">
              <p className="text-xs text-ink-muted">Attribution Method</p>
              <p className="text-sm font-semibold text-ink">
                {explanation?.method ?? 'Feature Attribution'}
              </p>
              <Badge variant={isSigned ? 'success' : 'info'}>
                {isSigned ? 'Signed local SHAP' : 'Global weights'}
              </Badge>
            </Card>
            <Card className="space-y-1.5">
              <p className="text-xs text-ink-muted">Baseline Expectation</p>
              <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
                {baseProb != null ? `${baseProb.toFixed(1)}%` : '—'}
              </p>
              <p className="text-[11px] text-ink-muted">Average training prior</p>
            </Card>
            <Card className="space-y-1.5">
              <p className="text-xs text-ink-muted">Final Default Prob.</p>
              <p
                className={`font-mono text-2xl font-semibold tabular-nums ${
                  activeRecord.prediction_result?.default_prediction === 1
                    ? 'text-rose-400'
                    : 'text-emerald-400'
                }`}
              >
                {predProb != null ? `${predProb.toFixed(1)}%` : '—'}
              </p>
              <p className="text-[11px] text-ink-muted">
                {activeRecord.prediction_result?.Result}
              </p>
            </Card>
            <Card className="space-y-1.5">
              <p className="text-xs text-ink-muted">Top Driver</p>
              <p className="text-sm font-semibold text-ink truncate">
                {chartData[0]?.label ?? '—'}
              </p>
              <p className="font-mono text-xs text-accent tabular-nums">
                {chartData[0]
                  ? isSigned
                    ? `${chartData[0].signed >= 0 ? '+' : ''}${chartData[0].signed.toFixed(2)} pts`
                    : `${chartData[0].absVal.toFixed(2)}%`
                  : '—'}
              </p>
            </Card>
          </div>

          {/* Horizontal Contribution Chart */}
          <Card padding="lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  {isSigned
                    ? 'Applicant-Level SHAP Contributions (percentage-point shift)'
                    : 'Global RandomForest Feature Importances (%)'}
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  {isSigned
                    ? 'Positive bars push default probability higher (rose). Negative bars reduce predicted risk (emerald).'
                    : 'Relative feature importance weights from the trained RandomForest classifier.'}
                </p>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-ink-secondary">
                {isSigned ? (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-risk" /> Increases Risk
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-safe" /> Decreases Risk
                    </span>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-accent" /> Importance
                  </span>
                )}
              </div>
            </div>

            <div className="h-[380px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 24, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148,163,184,0.08)"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    unit={isSigned ? ' pts' : '%'}
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={175}
                    stroke="#94a3b8"
                    fontSize={11.5}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<ExplainTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  {isSigned && <ReferenceLine x={0} stroke="rgba(248,250,252,0.28)" />}
                  <Bar dataKey={isSigned ? 'signed' : 'absVal'} radius={[4, 4, 4, 4]} barSize={18}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.feature}
                        fill={
                          isSigned
                            ? entry.signed >= 0
                              ? '#f43f5e'
                              : '#10b981'
                            : '#22d3ee'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Two-column factor breakdown */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card padding="lg" className="space-y-4">
              <h3 className="text-sm font-semibold text-ink">
                {isSigned ? 'Factors Increasing Predicted Risk' : 'Top Influential Features'}
              </h3>
              <div className="space-y-2">
                {positive.length === 0 ? (
                  <p className="text-xs text-ink-muted py-4">No positive risk drivers in top features.</p>
                ) : (
                  positive.map((item) => (
                    <div
                      key={item.feature}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-surface border border-border"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-ink truncate">{item.label}</p>
                        {item.applicantValue && (
                          <p className="text-[11px] font-mono text-ink-muted">
                            {item.applicantValue}
                          </p>
                        )}
                      </div>
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isSigned ? 'text-rose-400' : 'text-accent'
                        }`}
                      >
                        {isSigned ? `+${item.signed.toFixed(2)} pts` : `${item.absVal.toFixed(2)}%`}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </Card>

            {isSigned && (
              <Card padding="lg" className="space-y-4">
                <h3 className="text-sm font-semibold text-ink">Factors Decreasing Predicted Risk</h3>
                <div className="space-y-2">
                  {negative.length === 0 ? (
                    <p className="text-xs text-ink-muted py-4">No risk-reducing factors in top features.</p>
                  ) : (
                    negative.map((item) => (
                      <div
                        key={item.feature}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-surface border border-border"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-ink truncate">{item.label}</p>
                          {item.applicantValue && (
                            <p className="text-[11px] font-mono text-ink-muted">
                              {item.applicantValue}
                            </p>
                          )}
                        </div>
                        <span className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                          {item.signed.toFixed(2)} pts
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            )}
          </div>

          {/* Summary & Disclaimer */}
          <Card className="bg-surface/60 flex items-start gap-3">
            <Info className="h-4 w-4 text-accent shrink-0 mt-0.5" />
            <div className="space-y-1.5 text-xs text-ink-secondary leading-relaxed">
              <p className="text-ink font-medium">
                {explanation?.summary ?? 'Attribution generated directly from the trained model.'}
              </p>
              <p className="text-ink-muted">
                Statistical feature contributions describe how each input shifted this model prediction relative to its training baseline. They indicate statistical association, not causal proof.
              </p>
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

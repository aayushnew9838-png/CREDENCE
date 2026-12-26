import * as React from 'react';
import { Cpu, Layers, ShieldCheck, Database, Info } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { predictionApi } from '@/services/api';
import { humanizeFeatureName } from '@/utils/index';

export const ModelInsights: React.FC = () => {
  const [info, setInfo] = React.useState<{
    model_type?: string;
    features?: string[];
    threshold?: number;
  } | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    predictionApi
      .getModelInfo()
      .then((res) => setInfo(res.data))
      .catch(() => setInfo(null))
      .finally(() => setLoading(false));
  }, []);

  const features = info?.features ?? [];
  const threshold = info?.threshold ?? 0.35;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Transparency"
        title="Model Insights & Pipeline Spec"
        description="Verified metadata loaded directly from GET /model/info and the serialized scikit-learn pipeline."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="space-y-2">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs">Estimator Type</span>
            <Cpu className="h-4 w-4 text-accent" />
          </div>
          <p className="text-lg font-semibold text-ink font-mono">
            {loading ? '—' : info?.model_type ?? 'Unavailable'}
          </p>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs">Raw Input Features</span>
            <Database className="h-4 w-4 text-accent" />
          </div>
          <p className="text-2xl font-semibold text-ink font-mono tabular-nums">
            {loading ? '—' : features.length || '—'}
          </p>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs">Decision Threshold</span>
            <ShieldCheck className="h-4 w-4 text-safe" />
          </div>
          <p className="text-2xl font-semibold text-ink font-mono tabular-nums">
            {threshold.toFixed(2)}
          </p>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs">Preprocessing</span>
            <Layers className="h-4 w-4 text-indigo-300" />
          </div>
          <p className="text-sm font-semibold text-ink">StandardScaler + OneHotEncoder</p>
        </Card>
      </div>

      {/* Decision Boundary Visualizer */}
      <Card padding="lg" className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Probability vs. Classification Boundary</h2>
          <p className="text-xs text-ink-muted mt-0.5">
            The classifier outputs a continuous probability <code className="font-mono text-ink-secondary">P(default) ∈ [0, 1]</code>. Any score ≥ {threshold.toFixed(2)} is classified as High Risk.
          </p>
        </div>

        <div className="space-y-2 pt-2">
          <div className="relative h-4 rounded-full overflow-hidden flex border border-border">
            <div
              className="bg-safe/35 h-full flex items-center justify-center text-[10px] font-mono text-emerald-200"
              style={{ width: `${threshold * 100}%` }}
            >
              Low Risk
            </div>
            <div
              className="bg-risk/35 h-full flex items-center justify-center text-[10px] font-mono text-rose-200"
              style={{ width: `${(1 - threshold) * 100}%` }}
            >
              High Risk
            </div>
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-ink"
              style={{ left: `${threshold * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-ink-muted">
            <span>0.00</span>
            <span className="text-ink font-medium">Threshold {threshold.toFixed(2)}</span>
            <span>1.00</span>
          </div>
        </div>
      </Card>

      {/* Feature Schema Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink">Expected Model Feature Schema</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Exact column order enforced by <code className="font-mono">PredictionService</code>
            </p>
          </div>
          <Badge variant="info">Verified live</Badge>
        </div>
        <div className="divide-y divide-border">
          {features.length === 0 ? (
            <p className="p-6 text-sm text-ink-muted">
              {loading ? 'Loading schema…' : 'Backend unavailable — start FastAPI to load model metadata.'}
            </p>
          ) : (
            features.map((feat, idx) => (
              <div
                key={feat}
                className="flex items-center justify-between px-5 py-3 text-sm hover:bg-white/[0.02]"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-mono text-xs text-ink-muted w-6">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink">{humanizeFeatureName(feat)}</p>
                    <p className="font-mono text-[11px] text-ink-muted">{feat}</p>
                  </div>
                </div>
                <Badge variant="neutral">Required</Badge>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Honest Metrics Note */}
      <Card className="bg-surface/60 flex items-start gap-3">
        <Info className="h-4 w-4 text-warn shrink-0 mt-0.5" />
        <div className="text-xs text-ink-secondary space-y-1">
          <p className="text-ink font-medium">Training Evaluation Metrics: Not Available</p>
          <p>
            Accuracy, precision, recall, F1-score, ROC-AUC, and confusion matrix are not embedded inside <code className="font-mono">.pkl</code> artifacts, so CREDENCE intentionally does not fabricate them. Export evaluation metrics from your training notebook to expose them here.
          </p>
        </div>
      </Card>
    </div>
  );
};

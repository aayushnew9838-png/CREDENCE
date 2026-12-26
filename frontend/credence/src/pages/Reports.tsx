import * as React from 'react';
import { FileDown, CheckCircle2, FileText } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { applicationApi, reportApi } from '@/services/api';
import { formatCurrency, formatDate, formatPercent } from '@/utils/index';
import type { ApplicationRecord } from '@/types/index';

const REPORT_SECTIONS = [
  'CREDENCE Institutional Header & Timestamp',
  'Applicant & Loan Terms Summary',
  'Predicted Default Probability & Risk Class',
  'Model Threshold & Boundary Distance',
  'Human-Review & Decision-Support Disclaimer',
];

export const Reports: React.FC = () => {
  const [records, setRecords] = React.useState<ApplicationRecord[]>([]);
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [downloading, setDownloading] = React.useState(false);

  React.useEffect(() => {
    applicationApi
      .getAll()
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        const sorted = [...list].sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
        setRecords(sorted);
        if (sorted.length > 0) setSelectedId(sorted[0].id);
      })
      .catch(() => setRecords([]));
  }, []);

  const selected = records.find((r) => r.id === selectedId) ?? null;

  const handleDownload = async () => {
    if (!selected) return;
    setDownloading(true);
    try {
      const res = await reportApi.generate(selected.application_data);
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `credence-report-${selected.id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Export"
        title="Credit Assessment Reports"
        description="Generate downloadable PDF risk briefs via ReportLab from persisted applications."
        actions={
          <Button onClick={handleDownload} disabled={!selected} isLoading={downloading}>
            <FileDown className="h-4 w-4" />
            Download PDF Report
          </Button>
        }
      />

      <div className="grid lg:grid-cols-12 gap-6">
        <Card padding="none" className="lg:col-span-7 overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-ink">Select Assessment</h2>
          </div>
          {records.length === 0 ? (
            <div className="py-16 px-6 text-center space-y-2">
              <FileText className="h-7 w-7 text-ink-muted mx-auto" />
              <p className="text-sm font-medium text-ink">No assessments yet</p>
              <p className="text-xs text-ink-muted">
                Score a loan application first to export a PDF report.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border max-h-[420px] overflow-y-auto">
              {records.map((r) => {
                const isSel = r.id === selectedId;
                const isHigh = r.prediction_result?.default_prediction === 1;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    className={`w-full flex items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors cursor-pointer ${
                      isSel ? 'bg-accent/10' : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink truncate">
                        #{r.id} · {r.applicant_name}
                      </p>
                      <p className="text-[11px] font-mono text-ink-muted mt-0.5">
                        {formatCurrency(r.application_data?.loan_amnt ?? 0)} · {formatDate(r.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-xs text-ink">
                        {formatPercent(r.prediction_result?.default_probability ?? 0, 1)}
                      </span>
                      <Badge variant={isHigh ? 'danger' : 'success'} dot>
                        {r.prediction_result?.Result}
                      </Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        <Card padding="lg" className="lg:col-span-5 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-ink">Included Report Sections</h2>
            <p className="text-xs text-ink-muted mt-0.5">Generated server-side via ReportLab</p>
          </div>
          <ul className="space-y-2.5">
            {REPORT_SECTIONS.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-xs text-ink-secondary">
                <CheckCircle2 className="h-4 w-4 text-safe shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {selected && (
            <div className="pt-4 border-t border-border space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-muted">Selected ID</span>
                <span className="font-mono text-ink">#{selected.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Classification</span>
                <span className="font-mono text-ink">{selected.prediction_result?.Result}</span>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

import * as React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { documentApi } from '@/services/api';
import { formatCurrency } from '@/utils/index';

interface ProcessedResult {
  filename: string;
  size: number;
  extracted: any;
  uploadedAt: string;
}

const CashTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-elevated border border-border-strong px-3 py-2 text-xs shadow-xl">
      <p className="font-mono text-ink-muted mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} className="font-mono text-ink">
          {p.name}: <span className="font-semibold">{formatCurrency(p.value)}</span>
        </p>
      ))}
    </div>
  );
};

export const DocumentIntelligence: React.FC = () => {
  const [uploading, setUploading] = React.useState(false);
  const [dragActive, setDragActive] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [activeDoc, setActiveDoc] = React.useState<ProcessedResult | null>(null);

  const handleFile = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const res = await documentApi.upload(file);
      setActiveDoc({
        filename: file.name,
        size: file.size,
        extracted: res.data?.extracted_financials ?? {},
        uploadedAt: new Date().toLocaleTimeString(),
      });
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to parse document. Supported: .pdf, .csv');
    } finally {
      setUploading(false);
    }
  };

  const ext = activeDoc?.extracted;
  const transactions: any[] = ext?.transactions ?? [];
  const cashFlow: any[] = ext?.cash_flow_trend ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Document Intelligence"
        title="Statement Extraction Workspace"
        description="Upload bank statements (PDF) or transaction exports (CSV) to parse cash-flow indicators server-side."
      />

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        className={`flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-12 text-center cursor-pointer transition-colors ${
          dragActive
            ? 'border-accent bg-accent/5'
            : 'border-border-strong bg-card hover:border-slate-500/60'
        }`}
      >
        <input
          type="file"
          accept=".pdf,.csv"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = '';
          }}
        />
        <div className="h-11 w-11 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mb-3">
          <Upload className="h-5 w-5" />
        </div>
        <p className="text-sm font-semibold text-ink">
          {uploading ? 'Extracting financial data…' : 'Drop a PDF statement or CSV transaction file'}
        </p>
        <p className="text-xs text-ink-muted mt-1">
          Powered by pdfplumber &amp; pandas · Files stay in private backend storage
        </p>
      </label>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-risk/30 bg-risk/10 px-4 py-3 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {activeDoc && (
        <>
          <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-card border border-border">
            <div className="flex items-center gap-3 min-w-0">
              <FileText className="h-4 w-4 text-accent shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink truncate">{activeDoc.filename}</p>
                <p className="text-[11px] font-mono text-ink-muted">
                  {(activeDoc.size / 1024).toFixed(1)} KB · Parsed at {activeDoc.uploadedAt}
                </p>
              </div>
            </div>
            <Badge variant="success" dot>
              Parsed
            </Badge>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="space-y-1">
              <p className="text-xs text-ink-muted">Total Credits</p>
              <p className="font-mono text-xl font-semibold text-emerald-400 tabular-nums">
                {ext.total_credits != null ? formatCurrency(ext.total_credits) : '—'}
              </p>
            </Card>
            <Card className="space-y-1">
              <p className="text-xs text-ink-muted">Total Debits</p>
              <p className="font-mono text-xl font-semibold text-rose-400 tabular-nums">
                {ext.total_debits != null ? formatCurrency(ext.total_debits) : '—'}
              </p>
            </Card>
            <Card className="space-y-1">
              <p className="text-xs text-ink-muted">Avg Monthly Income</p>
              <p className="font-mono text-xl font-semibold text-ink tabular-nums">
                {ext.avg_monthly_income != null ? formatCurrency(ext.avg_monthly_income) : '—'}
              </p>
            </Card>
            <Card className="space-y-1">
              <p className="text-xs text-ink-muted">Avg Balance</p>
              <p className="font-mono text-xl font-semibold text-ink tabular-nums">
                {ext.avg_balance != null ? formatCurrency(ext.avg_balance) : '—'}
              </p>
            </Card>
          </div>

          {cashFlow.length > 0 && (
            <Card padding="lg" className="space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-ink">Monthly Cash Flow</h2>
                <p className="text-xs text-ink-muted">Inflows vs outflows parsed from statement</p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cashFlow} margin={{ top: 4, right: 12, left: -8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip content={<CashTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                    <Bar dataKey="in" name="Credits" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="out" name="Debits" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {transactions.length > 0 && (
            <Card padding="none" className="overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <h2 className="text-sm font-semibold text-ink">Extracted Transactions</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-[11px] font-mono uppercase tracking-[0.08em] text-ink-muted border-b border-border bg-surface/60">
                      <th className="py-3 px-5 font-medium">Date</th>
                      <th className="py-3 px-5 font-medium">Description</th>
                      <th className="py-3 px-5 font-medium">Category</th>
                      <th className="py-3 px-5 font-medium">Type</th>
                      <th className="py-3 px-5 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-sm">
                    {transactions.map((tx, i) => (
                      <tr key={i} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-5 font-mono text-xs text-ink-muted">{tx.date}</td>
                        <td className="py-3 px-5 text-ink">{tx.description}</td>
                        <td className="py-3 px-5">
                          <Badge variant="neutral">{tx.category ?? 'Uncategorized'}</Badge>
                        </td>
                        <td className="py-3 px-5">
                          <Badge variant={tx.type === 'credit' ? 'success' : 'danger'}>
                            {tx.type}
                          </Badge>
                        </td>
                        <td
                          className={`py-3 px-5 text-right font-mono font-medium tabular-nums ${
                            tx.type === 'credit' ? 'text-emerald-400' : 'text-ink'
                          }`}
                        >
                          {tx.type === 'credit' ? '+' : '-'}
                          {formatCurrency(Math.abs(tx.amount ?? 0), 2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

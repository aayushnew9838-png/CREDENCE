import * as React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, PlusCircle, ArrowUpRight, FolderOpen } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { applicationApi } from '@/services/api';
import { formatCurrency, formatDate, formatPercent } from '@/utils/index';
import type { ApplicationRecord } from '@/types/index';

export const Applications: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [records, setRecords] = React.useState<ApplicationRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [query, setQuery] = React.useState(searchParams.get('q') ?? '');
  const [riskFilter, setRiskFilter] = React.useState<'all' | 'high' | 'low'>('all');

  React.useEffect(() => {
    applicationApi
      .getAll()
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        setRecords(list.sort((a, b) => (b.id ?? 0) - (a.id ?? 0)));
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = React.useMemo(() => {
    return records.filter((r) => {
      if (riskFilter === 'high' && r.prediction_result?.default_prediction !== 1) return false;
      if (riskFilter === 'low' && r.prediction_result?.default_prediction !== 0) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${r.id} ${r.applicant_name} ${r.application_data?.loan_intent} ${r.application_data?.loan_grade} ${r.prediction_result?.Result}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, riskFilter, query]);

  const highCount = records.filter((r) => r.prediction_result?.default_prediction === 1).length;
  const lowCount = records.length - highCount;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Portfolio"
        title="Application History"
        description="Every assessment scored through POST /predict and persisted in SQLite."
        actions={
          <Link to="/app/assessment">
            <Button>
              <PlusCircle className="h-4 w-4" />
              New Assessment
            </Button>
          </Link>
        }
      />

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="h-4 w-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by ID, purpose, grade, or risk…"
            className="w-full h-10 pl-9 pr-3.5 rounded-lg bg-surface border border-border-strong text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent/60"
          />
        </div>

        <div className="inline-flex rounded-lg bg-surface border border-border p-1 text-xs">
          {(
            [
              ['all', `All (${records.length})`],
              ['high', `High Risk (${highCount})`],
              ['low', `Low Risk (${lowCount})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setRiskFilter(key)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                riskFilter === key
                  ? 'bg-elevated text-ink'
                  : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[11px] font-mono uppercase tracking-[0.08em] text-ink-muted border-b border-border bg-surface/60">
                <th className="py-3 px-5 font-medium">ID</th>
                <th className="py-3 px-5 font-medium">Applicant</th>
                <th className="py-3 px-5 font-medium">Purpose / Grade</th>
                <th className="py-3 px-5 font-medium text-right">Loan Amt</th>
                <th className="py-3 px-5 font-medium text-right">Income</th>
                <th className="py-3 px-5 font-medium text-right">LTI</th>
                <th className="py-3 px-5 font-medium text-right">Default Prob.</th>
                <th className="py-3 px-5 font-medium">Result</th>
                <th className="py-3 px-5 font-medium">Date</th>
                <th className="py-3 px-5 font-medium text-right">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-ink-muted text-sm">
                    Loading application history…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-16 px-5 text-center">
                    <FolderOpen className="h-7 w-7 text-ink-muted mx-auto mb-3" />
                    <p className="text-sm font-medium text-ink">No matching applications</p>
                    <p className="text-xs text-ink-muted mt-1">
                      {records.length === 0
                        ? 'Run your first credit assessment to populate the portfolio.'
                        : 'Try clearing your search or risk filter.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const isHigh = row.prediction_result?.default_prediction === 1;
                  return (
                    <tr key={row.id} className="hover:bg-white/[0.025] transition-colors">
                      <td className="py-3.5 px-5 font-mono text-xs text-ink-muted">#{row.id}</td>
                      <td className="py-3.5 px-5 font-medium text-ink">{row.applicant_name}</td>
                      <td className="py-3.5 px-5 text-xs font-mono text-ink-secondary">
                        {row.application_data?.loan_intent} · {row.application_data?.loan_grade}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono text-ink tabular-nums">
                        {formatCurrency(row.application_data?.loan_amnt ?? 0)}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono text-ink-secondary tabular-nums">
                        {formatCurrency(row.application_data?.person_income ?? 0)}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono text-ink-secondary tabular-nums">
                        {formatPercent(row.application_data?.loan_percent_income ?? 0, 1)}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono font-semibold text-ink tabular-nums">
                        {formatPercent(row.prediction_result?.default_probability ?? 0, 1)}
                      </td>
                      <td className="py-3.5 px-5">
                        <Badge variant={isHigh ? 'danger' : 'success'} dot>
                          {row.prediction_result?.Result}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-5 text-xs font-mono text-ink-muted">
                        {formatDate(row.created_at)}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <Link
                          to={`/app/result/${row.id}`}
                          state={{
                            applicationData: row.application_data,
                            prediction: row.prediction_result,
                            id: row.id,
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                        >
                          View
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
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

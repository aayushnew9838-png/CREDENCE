import * as React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileSearch,
  Cpu,
  GitBranch,
  FileDown,
  ShieldCheck,
  CheckCircle2,
  Layers,
  Activity,
} from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Applicant & Loan Profile',
    description:
      'Capture structured credit attributes—income, employment length, loan grade, interest rate, and bureau history—with automatic loan-to-income computation.',
    icon: Layers,
  },
  {
    step: '02',
    title: 'Document Signal Extraction',
    description:
      'Upload PDF bank statements or CSV exports. Parse credits, debits, balances, and transactions with transparent source verification before scoring.',
    icon: FileSearch,
  },
  {
    step: '03',
    title: 'ML Default Scoring',
    description:
      'Score applications against your trained RandomForest pipeline with StandardScaler and OneHotEncoder preprocessing using the 0.35 decision threshold.',
    icon: Cpu,
  },
  {
    step: '04',
    title: 'Explainable Decision Output',
    description:
      'Inspect applicant-level risk drivers, compare distance from the threshold, and export structured PDF credit assessment reports for human review.',
    icon: GitBranch,
  },
];

const PREVIEW_FACTORS = [
  { label: 'Loan-to-Income Ratio', value: '0.28', delta: '+0.09', risk: true },
  { label: 'Prior Default on File', value: 'No', delta: '-0.08', risk: false },
  { label: 'Annual Income', value: '$84,000', delta: '-0.06', risk: false },
  { label: 'Interest Rate', value: '11.4%', delta: '+0.04', risk: true },
];

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-canvas text-ink relative overflow-x-clip">
      {/* Subtle architectural background */}
      <div className="pointer-events-none fixed inset-0 grid-bg opacity-80" />
      <div
        className="pointer-events-none fixed top-[-240px] left-1/2 -translate-x-1/2 h-[560px] w-[960px] rounded-full opacity-25 blur-[120px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(34,211,238,0.45) 0%, rgba(99,102,241,0.18) 45%, transparent 75%)',
        }}
      />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 h-16 border-b border-border bg-canvas/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between">
          <Link to="/" className="focus:outline-none">
            <BrandMark />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13.5px] text-ink-secondary">
            <a href="#workflow" className="hover:text-ink transition-colors">
              Workflow
            </a>
            <a href="#capabilities" className="hover:text-ink transition-colors">
              Capabilities
            </a>
            <Link to="/app/model-insights" className="hover:text-ink transition-colors">
              Model Spec
            </Link>
            <Link to="/app/explainability" className="hover:text-ink transition-colors">
              Explainability
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/app/dashboard"
              className="hidden sm:inline-flex items-center h-9 px-3.5 text-[13px] font-medium text-ink-secondary hover:text-ink transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/app/assessment"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-accent text-slate-950 text-[13px] font-semibold hover:bg-cyan-300 transition-colors"
            >
              Launch App
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-7 space-y-7"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-border-strong text-xs font-mono text-ink-secondary">
                <span className="h-1.5 w-1.5 rounded-full bg-safe" />
                <span>ML-Powered Underwriting &amp; Explainable AI</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-semibold tracking-[-0.03em] leading-[1.06] text-ink">
                See the risk.
                <br />
                <span className="text-gradient">Understand the why.</span>
              </h1>

              <p className="text-base sm:text-[17px] text-ink-secondary max-w-xl leading-relaxed">
                CREDENCE pairs a trained credit-default ML pipeline with structured bank statement
                extraction, applicant-level explainability, and institutional-ready risk reports.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/app/assessment"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-accent text-slate-950 text-sm font-semibold hover:bg-cyan-300 transition-all shadow-[0_0_28px_-6px_rgba(34,211,238,0.55)]"
                >
                  Analyze Credit Risk
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/app/dashboard"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-card border border-border-strong text-sm font-medium text-ink hover:bg-card-hover transition-colors"
                >
                  Explore Platform
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-safe" />
                  11-Feature Pipeline
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-safe" />
                  0.35 Optimized Threshold
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-safe" />
                  PDF Report Export
                </span>
              </div>
            </motion.div>

            {/* Right: Crisp Product Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="lg:col-span-5"
            >
              <div className="panel p-6 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.85)] relative">
                <div className="flex items-center justify-between pb-4 border-b border-border">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-ink-muted">
                      Assessment Preview
                    </p>
                    <p className="text-sm font-semibold text-ink mt-0.5">Illustrative Sample</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-safe/10 text-emerald-300 border border-safe/25">
                    <span className="h-1.5 w-1.5 rounded-full bg-safe" />
                    Low Risk
                  </span>
                </div>

                {/* Probability readout + gauge bar */}
                <div className="py-5 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-ink-secondary">Predicted Default Probability</span>
                    <span className="font-mono text-2xl font-semibold text-ink tabular-nums">
                      21.4<span className="text-sm text-ink-muted">%</span>
                    </span>
                  </div>

                  <div className="relative h-2.5 w-full rounded-full bg-surface border border-border overflow-visible">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-safe to-accent"
                      style={{ width: '21.4%' }}
                    />
                    <div
                      className="absolute -top-1.5 -bottom-1.5 w-0.5 bg-ink"
                      style={{ left: '35%' }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
                    <span>0%</span>
                    <span className="text-ink-secondary">Threshold 35.0%</span>
                    <span>100%</span>
                  </div>
                </div>

                {/* Factor bars */}
                <div className="pt-4 border-t border-border space-y-2.5">
                  <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-ink-muted">
                    Key Drivers
                  </p>
                  {PREVIEW_FACTORS.map((f) => (
                    <div
                      key={f.label}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface border border-border"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-ink truncate">{f.label}</p>
                        <p className="text-[11px] font-mono text-ink-muted">{f.value}</p>
                      </div>
                      <span
                        className={`font-mono text-xs font-medium tabular-nums ${
                          f.risk ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {f.delta}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Workflow */}
        <section id="workflow" className="border-t border-border bg-surface/40">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
            <div className="max-w-2xl mb-12 space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-accent">
                Underwriting Pipeline
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
                Built for transparent credit decisions.
              </h2>
              <p className="text-sm sm:text-base text-ink-secondary">
                Every stage separates verified data, model scoring, and human review so nothing is hidden inside a black box.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {WORKFLOW_STEPS.map((item) => (
                <div key={item.step} className="panel-interactive p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="h-9 w-9 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                      <item.icon className="h-4 w-4" />
                    </div>
                    <span className="font-mono text-xs text-ink-muted">{item.step}</span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-[15px] font-semibold text-ink">{item.title}</h3>
                    <p className="text-[13px] text-ink-secondary leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Capabilities strip */}
        <section id="capabilities" className="border-t border-border">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <div className="h-9 w-9 rounded-lg bg-indigo/10 border border-indigo/25 flex items-center justify-center text-indigo-300">
                  <Activity className="h-4 w-4" />
                </div>
                <h3 className="text-base font-semibold text-ink">Portfolio Telemetry</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  Track real assessments persisted in SQLite with risk segmentation, probability distributions, and full audit trails.
                </p>
              </div>
              <div className="space-y-3">
                <div className="h-9 w-9 rounded-lg bg-accent/10 border border-accent/25 flex items-center justify-center text-accent">
                  <FileDown className="h-4 w-4" />
                </div>
                <h3 className="text-base font-semibold text-ink">Decision Reports</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  Generate structured PDF risk briefs containing applicant terms, model output, threshold distance, and disclaimers.
                </p>
              </div>
              <div className="space-y-3">
                <div className="h-9 w-9 rounded-lg bg-safe/10 border border-safe/25 flex items-center justify-center text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <h3 className="text-base font-semibold text-ink">Human-in-the-Loop</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  Designed strictly as a decision-support interface. Statistical contributions are presented clearly without claiming causation.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-border bg-surface/30">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-semibold tracking-tight text-ink">
                Ready to run an assessment?
              </h2>
              <p className="text-sm text-ink-secondary">
                Score a live loan application against your FastAPI RandomForest model in seconds.
              </p>
            </div>
            <Link
              to="/app/assessment"
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-accent text-slate-950 text-sm font-semibold hover:bg-cyan-300 transition-colors shrink-0"
            >
              Start Assessment
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
          <BrandMark />
          <p className="text-center sm:text-right">
            Decision-support tool only — predictions are model estimates and require human review.
          </p>
        </div>
      </footer>
    </div>
  );
};

import * as React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  FileSearch,
  FolderKanban,
  BarChart3,
  GitBranch,
  Cpu,
  FileDown,
  Settings,
  Menu,
  X,
  Search,
  ArrowUpRight,
} from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { cn } from '@/utils/index';

interface NavGroup {
  label: string;
  items: { name: string; icon: React.ElementType; path: string }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { name: 'Overview', icon: LayoutDashboard, path: '/app/dashboard' },
      { name: 'New Assessment', icon: PlusCircle, path: '/app/assessment' },
      { name: 'Applications', icon: FolderKanban, path: '/app/applications' },
      { name: 'Documents', icon: FileSearch, path: '/app/documents' },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { name: 'Risk Analytics', icon: BarChart3, path: '/app/analytics' },
      { name: 'Explainability', icon: GitBranch, path: '/app/explainability' },
      { name: 'Model Insights', icon: Cpu, path: '/app/model-insights' },
    ],
  },
  {
    label: 'System',
    items: [
      { name: 'Reports', icon: FileDown, path: '/app/reports' },
      { name: 'Settings', icon: Settings, path: '/app/settings' },
    ],
  },
];

export const MainLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const currentTitle = React.useMemo(() => {
    for (const group of NAV_GROUPS) {
      for (const item of group.items) {
        if (location.pathname.startsWith(item.path)) return item.name;
      }
    }
    if (location.pathname.startsWith('/app/result')) return 'Assessment Result';
    return 'Overview';
  }, [location.pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    navigate(`/app/applications?q=${encodeURIComponent(searchTerm.trim())}`);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — fixed on desktop, drawer on mobile */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-60 bg-surface border-r border-border flex flex-col transition-transform duration-200 ease-out lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-border shrink-0">
          <Link to="/" className="focus:outline-none">
            <BrandMark />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-white/[0.05]"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 pb-1.5 text-[10px] font-mono font-medium uppercase tracking-[0.14em] text-ink-muted">
                {group.label}
              </p>
              {group.items.map((item) => {
                const isActive =
                  item.path === '/app/dashboard'
                    ? location.pathname === '/app' || location.pathname === '/app/dashboard'
                    : location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      'group relative flex items-center gap-3 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors',
                      isActive
                        ? 'bg-accent/10 text-ink'
                        : 'text-ink-secondary hover:text-ink hover:bg-white/[0.04]'
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-accent" />
                    )}
                    <item.icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-colors',
                        isActive ? 'text-accent' : 'text-ink-muted group-hover:text-ink-secondary'
                      )}
                    />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-border shrink-0 space-y-2">
          <Link
            to="/app/model-insights"
            className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-white/[0.03] border border-border hover:border-border-strong transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2 w-2 rounded-full bg-safe shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-ink truncate">RandomForest ML</p>
                <p className="text-[10px] font-mono text-ink-muted">threshold 0.35</p>
              </div>
            </div>
            <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted shrink-0" />
          </Link>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-60">
        <header className="sticky top-0 z-30 h-16 bg-canvas/85 backdrop-blur-md border-b border-border px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-white/[0.05]"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-ink-muted">CREDENCE</span>
              <span className="hidden sm:inline text-ink-muted/50">/</span>
              <span className="font-medium text-ink truncate">{currentTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <form onSubmit={handleSearch} className="hidden md:block relative">
              <Search className="h-3.5 w-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search applications..."
                className="h-9 w-56 lg:w-64 pl-9 pr-3 rounded-lg bg-surface border border-border text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent/60 transition-colors"
              />
            </form>

            <span className="hidden sm:inline-block text-xs font-mono text-ink-muted">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>

            <Link
              to="/app/assessment"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-accent text-slate-950 text-xs font-semibold hover:bg-cyan-300 transition-colors"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Assess</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

import * as React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/ui/PageHeader';
import { Badge } from '@/components/ui/Badge';

export const Settings: React.FC = () => {
  const [saved, setSaved] = React.useState(false);
  const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001';

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        eyebrow="Configuration"
        title="Platform Settings"
        description="Runtime environment configuration and analyst workspace preferences."
      />

      <Card padding="lg" className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink">Backend API Connection</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Configured via <code className="font-mono">VITE_API_BASE_URL</code> in <code className="font-mono">frontend/credence/.env</code>
            </p>
          </div>
          <Badge variant="info">Active</Badge>
        </div>
        <Input label="API Base URL" value={apiUrl} readOnly />
      </Card>

      <Card padding="lg" className="space-y-5">
        <h2 className="text-sm font-semibold text-ink">Analyst Profile</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Display Name" defaultValue="Credit Risk Analyst" />
          <Input label="Workspace Role" defaultValue="Senior Underwriter" />
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 2000);
            }}
          >
            Save Preferences
          </Button>
          {saved && <span className="text-xs text-emerald-400">Saved locally</span>}
        </div>
      </Card>
    </div>
  );
};

'use client';

// T-180: Зведені метрики черги очікування.
import { Card } from '@fade/ui';
import type { WaitlistSummary } from '../hooks/use-waitlist-config';

const METRICS: Array<{ label: string; value: (summary: WaitlistSummary) => string }> = [
  { label: 'Total waiting', value: (summary) => String(summary.totalWaiting) },
  { label: 'Average wait time (min)', value: (summary) => String(summary.averageWaitTime) },
  { label: 'Cascade activation rate', value: (summary) => `${summary.cascadeActivationRate}%` },
  { label: 'Promotion rate', value: (summary) => `${summary.promotionRate}%` },
];

export default function WaitlistSummaryCard({ summary }: { summary: WaitlistSummary | null }) {
  return (
    <Card>
      <p className="text-caption font-semibold uppercase tracking-wider text-fg-muted">
        Waitlist
      </p>
      <h2 className="text-h4 text-fg">Real-time waitlist summary</h2>
      {summary ? (
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {METRICS.map((metric) => (
            <div
              key={metric.label}
              className="rounded-card border border-line bg-surface-sunken p-4"
            >
              <p className="text-caption text-fg-muted">{metric.label}</p>
              <p className="mt-1 text-h3 font-semibold text-fg">{metric.value(summary)}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-fg-muted">Loading summary...</p>
      )}
    </Card>
  );
}

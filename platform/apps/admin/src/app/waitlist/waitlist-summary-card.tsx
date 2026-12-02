'use client';

// T-180: Зведені метрики черги очікування.
import { Card, Badge } from '@fade/ui';
import type { WaitlistSummary } from '../hooks/use-waitlist-config';

const METRICS: Array<{ label: string; value: (summary: WaitlistSummary) => string }> = [
  { label: 'Total waiting', value: (summary) => String(summary.totalWaiting) },
  { label: 'Average wait time (min)', value: (summary) => String(summary.averageWaitTime) },
  { label: 'Cascade activation rate', value: (summary) => `${summary.cascadeActivationRate}%` },
  { label: 'Promotion rate', value: (summary) => `${summary.promotionRate}%` },
];

export default function WaitlistSummaryCard({ summary }: { summary: WaitlistSummary | null }) {
  return (
    <div className="fade-card-premium">
      <h2 className="text-h4 text-fg mb-4">Real-time waitlist summary</h2>
      {summary ? (
        <div className="space-y-3 md:grid md:grid-cols-2 lg:grid-cols-4 gap-3">
          {METRICS.map((metric) => (
            <div key={metric.label} className="fade-card p-4 rounded-xl border border-border-default/60">
              <p className="text-caption text-fg-muted mb-1">{metric.label}</p>
              <p className="text-h3 text-fg font-medium">{metric.value(summary)}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-fg-muted">Loading summary...</p>
      )}
    </div>
  );
}
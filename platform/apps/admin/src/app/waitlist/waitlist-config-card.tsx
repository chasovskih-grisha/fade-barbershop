'use client';

// T-180: Поточні параметри черги очікування — лише читання, без локального стану.
import { Card } from '@fade/ui';
import type { WaitlistConfiguration } from '../hooks/use-waitlist-config';

const ROWS: Array<{ label: string; value: (config: WaitlistConfiguration) => string | number }> = [
  { label: 'Max hold time (minutes)', value: (config) => config.maxHoldTimeMinutes },
  { label: 'Max missed slots pause', value: (config) => config.maxMissedSlotsPause },
  {
    label: 'Min slot hold duration (minutes)',
    value: (config) => config.minSlotHoldDurationMinutes,
  },
  { label: 'Cascade enabled', value: (config) => (config.enableCascade ? 'Yes' : 'No') },
  {
    label: 'Auto promotion enabled',
    value: (config) => (config.autoPromotionEnabled ? 'Yes' : 'No'),
  },
  {
    label: 'Priority scoring enabled',
    value: (config) => (config.priorityScoringEnabled ? 'Yes' : 'No'),
  },
];

export default function WaitlistConfigCard({ config }: { config: WaitlistConfiguration | null }) {
  return (
    <Card>
      <p className="text-caption font-semibold uppercase tracking-wider text-fg-muted">
        Waitlist
      </p>
      <h2 className="text-h4 text-fg">Waitlist configuration</h2>
      {config ? (
        <dl className="mt-4 flex flex-col">
          {ROWS.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-3 border-b border-line py-2 last:border-b-0"
            >
              <dt className="text-fg-secondary">{row.label}</dt>
              <dd className="text-right font-medium text-fg">{row.value(config)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-3 text-fg-muted">Loading configuration...</p>
      )}
    </Card>
  );
}

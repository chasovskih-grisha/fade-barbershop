'use client';

// Смуга «Потребує уваги» над KPI: те, що власник має розв'язати до зміни.
// Порожній список не рендерить нічого — дашборд не «шумить» placeholder-ами.
import Link from 'next/link';
import { Badge, Card } from '@fade/ui';
import { needsAttention } from './dashboard-attention';
import type { CalendarVisitDto } from './types';

const attentionLabel = (count: number): string =>
  count === 1 ? '1 подія' : count < 5 ? `${count} події` : `${count} подій`;

export default function DashboardAttention({
  visits,
  now,
}: {
  visits: CalendarVisitDto[];
  now: Date;
}) {
  const items = needsAttention(visits, now);
  if (items.length === 0) return null;

  return (
    <Card className="p-0">
      <div className="flex items-center justify-between border-b border-line p-4">
        <h2 className="font-display text-h4">Потребує уваги</h2>
        <Badge tone="warning">{attentionLabel(items.length)}</Badge>
      </div>
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="text-body font-medium text-fg">
                <span className="mr-2 tabular-nums text-fg-secondary">{item.time}</span>
                {item.title}
              </p>
              <p className="text-caption text-fg-muted">{item.hint}</p>
            </div>
            <Link
              href={`/calendar?date=${item.date}`}
              className="text-body underline hover:text-fg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
            >
              Календар
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

'use client';

// Тривалості послуги (T-4526a): базова й паралельна (T-4419) з позначкою,
// яку з них бере флоу бронювання.
import { Badge } from '@fade/ui';

export function ServiceDurations({
  duration,
  parallelDuration,
}: {
  duration: number;
  parallelDuration: number | null;
}) {
  return (
    <dl className="flex flex-wrap gap-6">
      <div className="flex items-center gap-2">
        <dt className="text-caption text-fg-muted">Тривалість візиту</dt>
        <dd className="text-body">{duration} хв</dd>
        {parallelDuration === null && <Badge tone="info">у флоу</Badge>}
      </div>
      <div className="flex items-center gap-2">
        <dt className="text-caption text-fg-muted">Паралельно, двоє майстрів</dt>
        <dd className="text-body">{parallelDuration === null ? '—' : `${parallelDuration} хв`}</dd>
      </div>
    </dl>
  );
}

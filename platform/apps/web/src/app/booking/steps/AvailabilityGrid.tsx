'use client';

import { Button } from '@fade/ui';
import type { AvailableSlotDto } from '../types';
import type { DayOption } from '../dateStrip';
import { AvailabilityGridTable } from './AvailabilityGridTable';
import { AvailabilityLegend } from './AvailabilityLegend';
import { freeSlotCount, gridTimes, refreshedTime } from './availability-grid-helpers';

export { gridTimes } from './availability-grid-helpers';

interface Props {
  days: DayOption[];
  byDate: Record<string, AvailableSlotDto[]>;
  date: string;
  selectedSlot: AvailableSlotDto | null;
  loading?: boolean;
  error?: string;
  updatedAt?: number | null;
  onRefresh?: () => void;
  onPick: (date: string, slot: AvailableSlotDto) => void;
}

/** Сітка «день × час»: вільні вікна на два тижні одним поглядом. */
export function AvailabilityGrid({
  days,
  byDate,
  date,
  selectedSlot,
  loading = false,
  error,
  updatedAt,
  onRefresh,
  onPick,
}: Props) {
  const times = gridTimes(byDate);
  const refreshedAt = refreshedTime(updatedAt);

  if (loading) {
    return (
      <div aria-busy="true" className="rounded-card border border-line bg-surface-raised p-4">
        <p className="text-body-s text-fg-secondary">Завантажуємо вільні вікна…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" aria-live="polite" className="text-caption text-fg-muted">
          {refreshedAt ? `Оновлено о ${refreshedAt}` : 'Вільні 15-хвилинні вікна'}
        </p>
        {onRefresh && (
          <Button variant="ghost" className="min-h-11" onClick={onRefresh}>
            Оновити вільні вікна
          </Button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-body-s text-semantic-danger">
          {error}
        </p>
      )}

      {times.length === 0 ? (
        <p className="rounded-card border border-line bg-surface-raised p-4 text-body-s text-fg-secondary">
          На найближчі два тижні вільних вікон немає.
        </p>
      ) : (
        <AvailabilityGridTable
          days={days}
          byDate={byDate}
          date={date}
          selectedSlot={selectedSlot}
          onPick={onPick}
        />
      )}

      <AvailabilityLegend freeCount={freeSlotCount(byDate)} />
    </div>
  );
}

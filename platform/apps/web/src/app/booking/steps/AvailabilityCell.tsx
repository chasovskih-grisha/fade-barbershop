'use client';

import type { AvailableSlotDto } from '../types';
import type { DayOption } from '../dateStrip';
import { shortDate } from './availability-grid-helpers';

const CELL =
  'min-h-11 min-w-11 rounded-input border px-2 py-1 text-caption tabular-nums transition-colors duration-min focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base';
const FREE =
  'border-line bg-surface-sunken text-fg hover:border-line-strong hover:bg-interactive';
const BUSY = 'cursor-not-allowed border-line bg-surface-base text-fg-muted line-through';
const SELECTED = 'border-accent bg-accent font-medium text-accent-fg';

interface Props {
  day: DayOption;
  date: string;
  slot: AvailableSlotDto | undefined;
  selectedSlot: AvailableSlotDto | null;
  onPick: (date: string, slot: AvailableSlotDto) => void;
}

export function AvailabilityCell({ day, date, slot, selectedSlot, onPick }: Props) {
  if (!slot) {
    return (
      <td className="px-2 py-1 text-center text-fg-muted">
        <span aria-hidden="true">—</span>
      </td>
    );
  }
  const when = `${day.label} ${shortDate(day.date)}`;
  if (slot.barbers.length === 0) {
    return (
      <td>
        <button
          type="button"
          disabled
          aria-label={`${slot.start}–${slot.end}, ${when}, зайнято`}
          className={`${CELL} ${BUSY}`}
        >
          {slot.start}
        </button>
      </td>
    );
  }
  const selected =
    selectedSlot?.start === slot.start &&
    selectedSlot?.end === slot.end &&
    day.date === date;
  return (
    <td>
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${slot.start}–${slot.end}, ${when}, вільно`}
        onClick={() => onPick(day.date, slot)}
        className={`${CELL} ${selected ? SELECTED : FREE}`}
      >
        {slot.start}
      </button>
    </td>
  );
}

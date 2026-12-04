'use client';

import type { AvailableSlotDto } from '../types';
import type { DayOption } from '../dateStrip';
import { AvailabilityCell } from './AvailabilityCell';
import { gridTimes, shortDate, slotAt } from './availability-grid-helpers';

interface Props {
  days: DayOption[];
  byDate: Record<string, AvailableSlotDto[]>;
  date: string;
  selectedSlot: AvailableSlotDto | null;
  onPick: (date: string, slot: AvailableSlotDto) => void;
}

export function AvailabilityGridTable({ days, byDate, date, selectedSlot, onPick }: Props) {
  const times = gridTimes(byDate);
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-surface-raised p-2 [-webkit-overflow-scrolling:touch]">
      <table aria-label="Вільні вікна на два тижні" className="w-max border-separate border-spacing-1">
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky left-0 z-10 bg-surface-raised px-2 py-1 text-left text-caption font-normal text-fg-muted"
            >
              Час
            </th>
            {days.map((day) => (
              <th
                key={day.date}
                scope="col"
                aria-current={day.date === date ? 'date' : undefined}
                className={`min-w-16 px-1 py-1 text-center text-caption font-medium ${
                  day.date === date ? 'text-fg' : 'text-fg-secondary'
                }`}
              >
                <span className="block">{day.label}</span>
                <span className="block font-normal text-fg-muted tabular-nums">
                  {shortDate(day.date)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {times.map((time) => (
            <tr key={time}>
              <th
                scope="row"
                className="sticky left-0 z-10 bg-surface-raised px-2 py-1 text-left text-caption font-normal text-fg-secondary tabular-nums"
              >
                {time}
              </th>
              {days.map((day) => (
                <AvailabilityCell
                  key={day.date}
                  day={day}
                  date={date}
                  slot={slotAt(byDate[day.date], time)}
                  selectedSlot={selectedSlot}
                  onPick={onPick}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

'use client';

// Тиждень барбера в read-режимі (T-4527a): графік T-4415 без редактора.
import { scheduleLines, type ScheduleWindow } from './barber-hub-model';

export function BarberHubSchedule({ windows }: { windows: ScheduleWindow[] }) {
  const lines = scheduleLines(windows);
  return (
    <section>
      <h2 className="mb-2 font-display text-h4 text-fg">Графік</h2>
      {lines.length === 0 ? (
        <p className="text-body text-fg-secondary">Графік не заповнено.</p>
      ) : (
        <ul className="grid gap-1 text-body">
          {lines.map((line) => (
            <li key={line.day} className="flex gap-2">
              <span className="w-28 text-fg-secondary">{line.day}</span>
              <span className="tabular-nums text-fg">{line.hours}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

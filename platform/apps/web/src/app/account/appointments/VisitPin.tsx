'use client';

// Закріплений візит у діалогах кабінету (T-4712b, специфікація T-4712a).
// Це факти візиту, а не кроки флоу: пін не веде назад у запис і не рахує
// підсумок. Новий час — один ввічливий live-рядок, похідний від полів.
import type { ExtendedAppointment } from '@/lib/api/appointments';
import { awaitsDeposit, bookedWhenLabel, dayWord } from './visit-pin';

export interface VisitPinNewTime {
  date: string;
  start: string;
  end: string;
}

export function VisitPin({
  visit,
  newTime = null,
  now = new Date(),
}: {
  visit: ExtendedAppointment;
  newTime?: VisitPinNewTime | null;
  now?: Date;
}) {
  const facts = [visit.locationName, visit.serviceName, visit.barberName].filter(Boolean);
  const newTimeLabel = newTime
    ? `Новий час · ${dayWord(newTime.date, now)} ${newTime.start}–${newTime.end}`
    : null;

  return (
    <section
      aria-label="Цей візит"
      className="rounded-[var(--radius-card)] border border-line bg-surface-sunken px-3 py-2 flex flex-col gap-1 text-body-s"
    >
      <p className="text-fg-secondary">Цей візит</p>
      {facts.length > 0 ? <p className="text-fg">{facts.join(' · ')}</p> : null}
      <p className="text-fg-secondary">Зараз · {bookedWhenLabel(visit, now)}</p>
      {awaitsDeposit(visit, now) ? <p className="text-fg-secondary">Депозит переноситься</p> : null}
      <p aria-live="polite" className="text-fg">
        {newTimeLabel}
      </p>
    </section>
  );
}

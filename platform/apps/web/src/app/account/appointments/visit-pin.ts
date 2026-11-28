// Факти закріпленого візиту (T-4712b): «Зараз» і «Новий час» — у зоні
// барбершопу, не браузера. Пін читає візит, який йому передали, і не тримає
// власної копії часу.
import type { ExtendedAppointment } from '@/lib/api/appointments';
import { depositHoldView } from './deposit-summary';

const KYIV = 'Europe/Kyiv';
const DAY_MS = 24 * 60 * 60 * 1000;

const shortDayFmt = new Intl.DateTimeFormat('uk-UA', {
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  timeZone: KYIV,
});

function kyivDay(at: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: KYIV,
  }).format(at);
}

/** «сьогодні» / «завтра» / «пт, 18.11» — дата візиту в зоні барбершопу. */
export function dayWord(date: string, now: Date): string {
  if (date === kyivDay(now)) return 'сьогодні';
  if (date === kyivDay(new Date(now.getTime() + DAY_MS))) return 'завтра';
  const at = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(at.getTime())) return date;
  return shortDayFmt.format(at).replace(',', '');
}

/** «Зараз · сьогодні 14:00–14:30». */
export function bookedWhenLabel(
  visit: Pick<ExtendedAppointment, 'date' | 'startTime' | 'endTime'>,
  now: Date
): string {
  const word = dayWord(visit.date, now);
  const time = visit.endTime ? `${visit.startTime}–${visit.endTime}` : visit.startTime;
  return `${word} ${time}`;
}

/** Візит, який ще чекає на депозит: лише тоді пін каже про перенесення. */
export function awaitsDeposit(visit: Pick<ExtendedAppointment, 'deposit'>, now: Date): boolean {
  return depositHoldView(visit, now) === 'active';
}

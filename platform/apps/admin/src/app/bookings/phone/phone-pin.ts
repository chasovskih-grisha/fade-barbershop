// Факти для піна читання вголос (T-4713a §6.2 → T-4713b). Чисті функції:
// жодного DOM — компонент лише показує те, що вже вибрано у формі.

/** `HH:MM–HH:MM` одного факту «коли»; `null`, якщо час невалідний. */
export function timeRange(start: string, end: string): string | null {
  const from = new Date(start);
  const to = new Date(end);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;
  return `${clock(from)}–${clock(to)}`;
}

function clock(date: Date): string {
  const pad = (value: number): string => String(value).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** «сьогодні» / «завтра» для дати слота; інші дні — сама дата. */
export function dayLabel(dateIso: string, today = new Date()): string {
  const date = new Date(dateIso);
  if (Number.isNaN(date.getTime())) return dateIso;
  const days = Math.round((startOfDay(date).getTime() - startOfDay(today).getTime()) / 86_400_000);
  if (days === 0) return 'сьогодні';
  if (days === 1) return 'завтра';
  return date.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit' });
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Факт «коли»: «сьогодні 14:00–14:30». Без обраного слота — `null`. */
export function whenFact(
  dateIso: string,
  slot: { start: string; end: string } | null,
  today = new Date()
): string | null {
  if (!dateIso || !slot) return null;
  const range = timeRange(slot.start, slot.end);
  if (!range) return null;
  return `${dayLabel(dateIso, today)} ${range}`;
}

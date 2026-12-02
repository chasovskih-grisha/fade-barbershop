import type { OpeningHour } from '@/lib/api/locations';

/** A dated exception overrides the weekly row for that studio-local day (T-4414). */
export interface WorkdayException {
  date: string;
  closed?: boolean;
  from?: string | null;
  to?: string | null;
}

function localParts(now: Date, timeZone?: string | null) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    ...(timeZone ? { timeZone } : {}),
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  // Domain index: 0 = Monday … 6 = Sunday, the same as OpeningHour.dayOfWeek.
  return {
    day: weekday === -1 ? 0 : (weekday + 6) % 7,
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

const toMinutes = (value: string): number => {
  const [hours, minutes] = value.split(':').map(Number);
  return (hours ?? 0) * 60 + (minutes ?? 0);
};

/**
 * Open state in the studio's own zone, not the device's (T-4414). Without a
 * recorded zone the device zone is used, as before. Null when the record has no
 * hours at all: the card must not invent a schedule.
 */
export function openStatusAt({
  hours,
  exceptions = [],
  now,
  timeZone = null,
}: {
  hours: OpeningHour[] | null | undefined;
  exceptions?: WorkdayException[] | null | undefined;
  now: Date;
  timeZone?: string | null | undefined;
}): { open: boolean; today: string | null } | null {
  if (!hours || hours.length === 0) return null;
  const local = localParts(now, timeZone);
  const exception = (exceptions ?? []).find((entry) => entry.date === local.date);
  if (exception) {
    if (exception.closed || !exception.from || !exception.to) return { open: false, today: null };
    const open =
      local.minutes >= toMinutes(exception.from) && local.minutes < toMinutes(exception.to);
    return { open, today: `${exception.from}–${exception.to}` };
  }
  const today = hours.find((entry) => entry.dayOfWeek === local.day);
  if (!today) return { open: false, today: null };
  if (today.closed || !today.open || !today.close) return { open: false, today: 'Вихідний' };
  const open = local.minutes >= toMinutes(today.open) && local.minutes < toMinutes(today.close);
  return { open, today: `${today.open}–${today.close}` };
}

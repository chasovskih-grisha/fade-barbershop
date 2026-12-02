import type { OpeningHourDto } from './api/locations';

// T-4488: the studio's own schedule is Europe/Kyiv, so "today" and "open now"
// must not follow the device timezone. The mobile home used to show no open
// state at all; this is the same rule the website card uses.
const STUDIO_TIME_ZONE = 'Europe/Kyiv';

export const domainDayIndex = (now: Date = new Date()): number => {
  const day = new Intl.DateTimeFormat('ru-RU', {
    timeZone: STUDIO_TIME_ZONE,
    weekday: 'short',
  }).format(now);
  const weekdayMap: Record<string, number> = {
    пн: 0, вт: 1, ср: 2, чт: 3, пт: 4, сб: 5, не: 6,
  };
  return weekdayMap[day.toLowerCase()] ?? 0;
};

/** Today's interval, `Вихідний`, or null when the API did not send hours. */
export function todayHours(hours: OpeningHourDto[] | undefined, now: Date = new Date()): string | null {
  if (!hours || hours.length === 0) return null;
  const today = hours.find((day) => day.dayOfWeek === domainDayIndex(now));
  if (!today) return null;
  if (today.closed || !today.open || !today.close) return 'Вихідний';
  return `${today.open}–${today.close}`;
}

const minutesOfDay = (time: string): number | null => {
  const [hours, minutes] = time.split(':');
  return hours && minutes ? Number(hours) * 60 + Number(minutes) : null;
};

/** null when the schedule cannot answer (no hours, closed, malformed time). */
export function openNow(hours: OpeningHourDto[] | undefined, now: Date = new Date()): boolean | null {
  if (!hours || hours.length === 0) return null;
  const today = hours.find((day) => day.dayOfWeek === domainDayIndex(now));
  if (!today || today.closed || !today.open || !today.close) return null;
  const opens = minutesOfDay(today.open);
  const closes = minutesOfDay(today.close);
  if (opens === null || closes === null) return null;
  const hourStr = new Intl.DateTimeFormat('en-US', {
    timeZone: STUDIO_TIME_ZONE,
    hour: '2-digit',
    hourCycle: 'h24',
  }).format(now);
  const minuteStr = new Intl.DateTimeFormat('en-US', {
    timeZone: STUDIO_TIME_ZONE,
    minute: '2-digit',
  }).format(now);
  const minutes = Number(minuteStr) + Number(hourStr) * 60;
  return minutes >= opens && minutes < closes;
}

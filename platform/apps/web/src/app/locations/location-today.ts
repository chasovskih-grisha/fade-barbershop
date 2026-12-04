import type { OpeningHour } from '@/lib/api/locations';

// Studio timezone: Europe/Kyiv (T-4488) — the barbershop's own schedule timezone.
// All day-of-week and time calculations use this IANA zone so that a visitor in
// any device timezone sees the studio's actual "today" and "open now" state.
const STUDIO_TIME_ZONE = 'Europe/Kyiv';

/** Domain index of the day (0 = Monday … 6 = Sunday) in the studio's timezone. */
export const domainDayIndex = (now: Date = new Date()): number => {
  const day = new Intl.DateTimeFormat('ru-RU', {
    timeZone: STUDIO_TIME_ZONE,
    weekday: 'short',
  }).format(now);
  // Monday=1..Sunday=7 in locale, convert to 0=Mon..6=Sun
  const weekdayMap: Record<string, number> = {
    пн: 0, вт: 1, ср: 2, чт: 3, пт: 4, сб: 5, не: 6,
    Пн: 0, Вт: 1, Ср: 2, Чт: 3, Пт: 4, Сб: 5, Не: 6,
  };
  return weekdayMap[day] ?? weekdayMap[day.toLowerCase()] ?? 0;
};

/** Hours for today based on the studio's timezone schedule. */
export function todayHours(hours: OpeningHour[], now: Date = new Date()): string | null {
  if (hours.length === 0) return null;
  const today = hours.find((day) => day.dayOfWeek === domainDayIndex(now));
  if (!today) return null;
  if (today.closed || !today.open || !today.close) return 'Вихідний';
  return `${today.open}–${today.close}`;
}

/** Minutes of day from "HH:MM"; null for unparseable time. */
const minutesOfDay = (time: string): number | null => {
  const [hours, minutes] = time.split(':');
  return hours && minutes ? Number(hours) * 60 + Number(minutes) : null;
};

/** Check if the studio is open right now, according to the studio's timezone schedule. */
export function openNow(hours: OpeningHour[], now: Date = new Date()): boolean | null {
  const today = hours.find((day) => day.dayOfWeek === domainDayIndex(now));
  if (!today || today.closed || !today.open || !today.close) return null;
  const opens = minutesOfDay(today.open);
  const closes = minutesOfDay(today.close);
  if (opens === null || closes === null) return null;
  // Get current hour+minute in the studio timezone
  const hourStr = new Intl.DateTimeFormat('en-US', {
    timeZone: STUDIO_TIME_ZONE,
    hour: '2-digit',
    hourCycle: 'h24',
  }).format(now);
  const minuteStr = new Intl.DateTimeFormat('en-US', {
    timeZone: STUDIO_TIME_ZONE,
    minute: '2-digit',
  }).format(now);
  const m = Number(minuteStr) + Number(hourStr) * 60;
  return m >= opens && m < closes;
}

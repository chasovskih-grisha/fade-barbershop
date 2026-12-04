// Фаза запуску сайту — одне явне джерело замість здогадок.
// `NEXT_PUBLIC_LAUNCH_PHASE=pre` (або будь-що, крім `live`) закриває індексацію
// й дозволяє тримати «готуємось до відкриття» як свідомий режим.
// `NEXT_PUBLIC_BOOKING_OPEN=false` примусово закриває запис, навіть коли
// каталог уже має локації (наприклад, тиждень підготовки перед відкриттям).
//
// Обидві змінні читаються напряму (`process.env.NEXT_PUBLIC_*`), щоб Next
// підставив значення і на сервері, і в клієнтському бандлі.

export const isLaunched = process.env.NEXT_PUBLIC_LAUNCH_PHASE === 'live';

/** Запис примусово закрито конфігурацією (не через порожній каталог). */
export function isBookingPaused(): boolean {
  return process.env.NEXT_PUBLIC_BOOKING_OPEN === 'false';
}

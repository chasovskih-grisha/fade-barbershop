'use client';

import { useEffect, useState } from 'react';
import type { OpeningHour } from '@/lib/api/locations';
import { openStatusAt, type WorkdayException } from './open-status';

// T-4820 продовжений: «Сьогодні» і «Відкрито зараз» — це стан, а не текст.
// Картка рендериться на сервері (і на ISR-сторінці лежить у кеші), тож
// `new Date()` під час рендера замерзає на моменті збірки. Компонент бере
// серверний момент як початковий (щоб перший кадр збігався з розміткою), а
// після монтування перечитує годинник і далі оновлюється щохвилини.
// Часовий пояс студії поки не зберігається — «сьогодні» лишається днем
// пристрою, як і задокументовано в location-today.ts.

export function LocationOpenState({
  hours,
  initialNow,
  timeZone,
  exceptions,
}: {
  hours: OpeningHour[];
  initialNow: string;
  timeZone?: string | null;
  exceptions?: WorkdayException[] | null;
}) {
  const [now, setNow] = useState(() => new Date(initialNow));

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 60_000);
    return () => clearInterval(timer);
  }, []);

  const status = openStatusAt({ hours, exceptions, now, timeZone });
  if (!status) return null;

  return (
    <p className="text-caption text-fg-secondary" suppressHydrationWarning>
      {status.today ? `Сьогодні: ${status.today}` : 'Зачинено'}
      {status.today &&
        status.today !== 'Вихідний' &&
        ` · ${status.open ? 'Відкрито зараз' : 'Зачинено'}`}
    </p>
  );
}

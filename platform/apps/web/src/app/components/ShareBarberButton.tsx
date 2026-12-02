'use client';

import { useEffect, useState } from 'react';
import { trackEvent } from '@/lib/analytics/analytics-core';

type ShareStatus = 'idle' | 'copied' | 'failed';

const FEEDBACK: Record<Exclude<ShareStatus, 'idle'>, string> = {
  copied: 'Посилання скопійовано',
  failed: 'Не вдалося скопіювати — скопіюйте адресу з рядка браузера',
};

// T-4862a: профіль майстра можна поширити. Абсолютну адресу будуємо від
// origin сторінки, як LocationShare (T-4840a), щоб скопійоване посилання
// відкривалося поза застосунком.
export function ShareBarberButton({
  barber,
}: {
  barber: { id: string; name: string; slug?: string };
}) {
  const [status, setStatus] = useState<ShareStatus>('idle');
  // Кожне нове підтвердження — новий відлік: без лічильника повторне копіювання
  // лишає той самий статус, ефект не перезапускається і підказка зникає раніше,
  // ніж гість її прочитає.
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (status === 'idle') return;
    const timer = setTimeout(() => setStatus('idle'), 4000);
    return () => clearTimeout(timer);
  }, [status, round]);

  function report(next: Exclude<ShareStatus, 'idle'>) {
    setStatus(next);
    setRound((count) => count + 1);
  }

  async function share() {
    const url = new URL(`/barbers/${barber.slug || barber.id}`, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title: barber.name, url });
        trackEvent('barber_shared', { barber_id: barber.id, method: 'share_sheet' });
        return;
      } catch (error) {
        // Гість закрив системне вікно — це не помилка й не привід копіювати.
        if (error instanceof Error && error.name === 'AbortError') return;
        // Вікно є, але не спрацювало (немає фокусу, немає застосунку-цілі):
        // нижче лишається копіювання, щоб посилання все одно можна було взяти.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      trackEvent('barber_shared', { barber_id: barber.id, method: 'clipboard' });
      report('copied');
    } catch {
      report('failed');
    }
  }

  return (
    <span className="flex flex-col gap-1">
      <button
        type="button"
        onClick={share}
        className="inline-flex h-12 items-center justify-center rounded-input border border-line bg-transparent px-6 font-text text-body font-medium text-fg transition-colors hover:bg-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
      >
        Поділитися
      </button>
      <span role="status" className="text-caption text-fg-secondary">
        {status === 'idle' ? '' : FEEDBACK[status]}
      </span>
    </span>
  );
}

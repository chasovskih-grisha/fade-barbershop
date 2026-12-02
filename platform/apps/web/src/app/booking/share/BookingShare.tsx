'use client';

// T-053t: кнопка «Поділитися» на екрані підтвердження. Системний share-sheet
// якщо є, інакше копіювання; соцмережі — deep-link'и з тим самим UTM-джерелом.
import { useEffect, useState } from 'react';
import { SHARE_CHANNELS, bookingShareUrl, channelShareUrl } from './booking-share-links';

type Status = 'idle' | 'copied' | 'failed';

const FEEDBACK: Record<Exclude<Status, 'idle'>, string> = {
  copied: 'Посилання скопійовано',
  failed: 'Не вдалося скопіювати — скопіюйте адресу з рядка браузера',
};

export function BookingShare({ text = 'Запишіться у Fade' }: { text?: string }) {
  const [status, setStatus] = useState<Status>('idle');
  const [origin, setOrigin] = useState('');

  useEffect(() => setOrigin(window.location.origin), []);
  useEffect(() => {
    if (status === 'idle') return;
    const timer = setTimeout(() => setStatus('idle'), 4000);
    return () => clearTimeout(timer);
  }, [status]);

  async function share() {
    const url = bookingShareUrl(origin || window.location.origin, 'native');
    try {
      if (navigator.share) {
        await navigator.share({ title: text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setStatus('copied');
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setStatus('failed');
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={share}
        className="inline-flex h-12 items-center justify-center rounded-input border border-line bg-transparent px-6 font-text text-body font-medium text-fg transition-colors hover:bg-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
      >
        Поділитися записом
      </button>
      <ul className="flex flex-wrap justify-center gap-3 text-caption">
        {SHARE_CHANNELS.map(({ id, label }) => (
          <li key={id}>
            <a
              href={origin ? channelShareUrl(id, bookingShareUrl(origin, id), text) : undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="text-fg-secondary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
      <span role="status" className="text-caption text-fg-secondary">
        {status === 'idle' ? '' : FEEDBACK[status]}
      </span>
    </div>
  );
}

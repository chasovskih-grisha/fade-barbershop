import type { ReactNode } from 'react';
import { cn } from './cn';

export interface PageIntroProps {
  /** Надзаголовок-бейдж; порожній — не рендериться. */
  eyebrow?: string | undefined;
  title: string;
  /** Одне-два речення під заголовком. */
  lede?: string | undefined;
  /** Додатковий вміст під вступом: дія, чипи, пошук, переваги. */
  children?: ReactNode;
  className?: string | undefined;
}

/**
 * Вступ сторінки: один `<h1>` на маршрут, один надзаголовок, один лід.
 * Спільний контракт для публічних сторінок — заголовок не «губиться» в hero
 * і не дублюється; порядок «eyebrow → h1 → lede → додатковий вміст»
 * однаковий на всіх екранах.
 */
export function PageIntro({ eyebrow, title, lede, children, className }: PageIntroProps) {
  return (
    <header className={cn('flex flex-col gap-6', className)}>
      {eyebrow ? (
        <div className="inline-flex w-fit items-center gap-2 rounded-pill border border-line px-4 py-2 text-caption font-semibold uppercase text-fg-muted">
          {eyebrow}
        </div>
      ) : null}
      <h1 className="font-display text-display font-bold leading-none text-fg">{title}</h1>
      {lede ? <p className="max-w-3xl text-bodyLg text-fg-secondary">{lede}</p> : null}
      {children}
    </header>
  );
}

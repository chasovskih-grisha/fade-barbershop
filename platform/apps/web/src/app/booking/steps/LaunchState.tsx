'use client';

// Узагальнений стан «запис ще не відкрито» (T-4614e): та сама розповідь і ті
// самі два кроки далі — на кроці локації та на публічних сторінках, де ще
// немає активної студії. Текст не дублюється по екранах.

import { Link } from '@/routing';

const primaryClass =
  'inline-flex h-11 items-center justify-center rounded-input bg-accent px-5 text-body font-medium text-accent-fg';
const secondaryClass =
  'inline-flex h-11 items-center justify-center rounded-input border border-line px-5 text-body font-medium text-fg';

export type LaunchStateAction = { href: string; label: string };

export default function LaunchState({
  title,
  body,
  primary,
  secondary,
  eyebrow = 'Готуємось до відкриття',
}: {
  title: string;
  body: string;
  primary: LaunchStateAction;
  secondary?: LaunchStateAction;
  eyebrow?: string;
}) {
  return (
    <section className="flex flex-col items-start gap-4 rounded-card border border-line bg-surface-sunken p-6">
      <div className="inline-flex items-center gap-2 rounded-pill border border-line px-3 py-1.5 text-caption font-semibold uppercase text-fg-muted">
        {eyebrow}
      </div>
      <h2 className="font-display text-h3 font-bold text-fg">{title}</h2>
      <p className="text-body text-fg-secondary">{body}</p>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link href={primary.href} className={primaryClass}>
          {primary.label}
        </Link>
        {secondary && (
          <Link href={secondary.href} className={secondaryClass}>
            {secondary.label}
          </Link>
        )}
      </div>
    </section>
  );
}

// «Потребує уваги» на головній адмінки: два випадки, які власник мусить
// розв'язати до початку зміни — візит без підтвердження і візит, чий час уже
// минув, а статус досі активний. Логіка чиста, щоб її можна було перевірити
// без дашборда й без часу зі стіни.

import type { CalendarVisitDto } from './types';

export type AttentionKind = 'overdue' | 'unconfirmed';

export interface AttentionItem {
  id: string;
  kind: AttentionKind;
  /** ISO-дата візиту — для посилання на календар цього дня. */
  date: string;
  /** Локальний час початку, `ГГ:ХХ`. */
  time: string;
  title: string;
  hint: string;
}

const TITLES: Record<AttentionKind, string> = {
  overdue: 'Час минув — візит не розпочато',
  unconfirmed: 'Візит без підтвердження',
};

const HINTS: Record<AttentionKind, string> = {
  overdue: 'Підтвердіть, перенесіть або скасуйте, щоб не тримати крісло.',
  unconfirmed: 'Клієнт ще не підтвердив — варто нагадати.',
};

const pad = (n: number) => String(n).padStart(2, '0');

/** Локальний початок: дата — для посилання на календар, час — для рядка. */
const localStart = (iso: string): { date: string; time: string } => {
  const date = new Date(iso);
  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
};

/**
 * Список уваги: спершу прострочені, далі непідтверджені; усе — за часом
 * початку. `limit` тримає смугу короткою: це підказка, не черга задач.
 */
export function needsAttention(visits: CalendarVisitDto[], now: Date, limit = 3): AttentionItem[] {
  const nowMs = now.getTime();
  const items: AttentionItem[] = [];

  for (const visit of visits) {
    if (visit.status !== 'booked' && visit.status !== 'confirmed') continue;
    const startMs = new Date(visit.start).getTime();
    if (Number.isNaN(startMs)) continue;

    const kind: AttentionKind | null =
      startMs < nowMs ? 'overdue' : visit.status === 'booked' ? 'unconfirmed' : null;
    if (!kind) continue;

    items.push({
      id: visit.id,
      kind,
      ...localStart(visit.start),
      title: TITLES[kind],
      hint: HINTS[kind],
    });
  }

  return items
    .sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'overdue' ? -1 : 1;
      return a.time.localeCompare(b.time);
    })
    .slice(0, limit);
}

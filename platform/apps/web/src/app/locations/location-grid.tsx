import type { ReactNode } from 'react';

// T-4829: одна студія займає рядок; дві й більше ділять його на дві колонки
// від `md`. На 320px завжди одна колонка — картка не стискається в пів екрана.

export function studioGridClass(count: number): string {
  return count > 1 ? 'grid grid-cols-1 gap-8 md:grid-cols-2' : 'grid grid-cols-1 gap-8';
}

export function StudioGrid({ count, children }: { count: number; children: ReactNode }) {
  return <ul className={`${studioGridClass(count)} list-none p-0 m-0`}>{children}</ul>;
}

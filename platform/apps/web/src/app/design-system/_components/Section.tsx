import type { ReactNode } from 'react';

/** Спільна обгортка розділу: якір, англійський kicker, заголовок, опис. */
export function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-line pt-10">
      <div className="mb-6 max-w-3xl">
        <p className="text-caption font-medium text-fg-muted">{id}</p>
        <h2 id={`${id}-title`} className="mt-2 font-display text-h2 text-fg">
          {title}
        </h2>
        {intro ? <p className="mt-3 text-body text-fg-secondary">{intro}</p> : null}
      </div>
      {children}
    </section>
  );
}

/** Демонстраційна поверхня: підпис і живий приклад на raised-картці. */
export function Example({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-card border border-line bg-surface-raised p-4">
      <p className="text-caption font-medium text-fg-muted">{label}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}
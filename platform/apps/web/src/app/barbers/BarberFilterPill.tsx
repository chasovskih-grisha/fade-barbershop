import type { ReactNode } from 'react';

export function BarberFilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center rounded-pill px-4 py-2 text-caption font-semibold transition-all cursor-pointer ${
        active
          ? 'bg-accent text-accent-fg'
          : 'bg-surface-sunken border border-line text-fg-secondary hover:text-fg'
      }`}
    >
      {children}
    </button>
  );
}

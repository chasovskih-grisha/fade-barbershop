import type { KeyboardEvent } from 'react';
import { triggerClass } from './select-classes';

interface SelectTriggerProps {
  selectId: string;
  listboxId: string;
  describedBy: string | undefined;
  isOpen: boolean;
  showListbox: boolean;
  blocked: boolean;
  activeIndex: number;
  shownLabel: string;
  muted: boolean;
  error: string | undefined;
  onToggle: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

/** Кнопка-combobox: вся ARIA-обвʼязка тригера живе тут. */
export function SelectTrigger({
  selectId,
  listboxId,
  describedBy,
  isOpen,
  showListbox,
  blocked,
  activeIndex,
  shownLabel,
  muted,
  error,
  onToggle,
  onKeyDown,
}: SelectTriggerProps) {
  const activeOptionId =
    showListbox && activeIndex >= 0 ? `${selectId}-option-${activeIndex}` : undefined;

  return (
    <button
      id={selectId}
      type="button"
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      aria-controls={showListbox ? listboxId : undefined}
      aria-activedescendant={activeOptionId}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy}
      disabled={blocked}
      onClick={onToggle}
      onKeyDown={onKeyDown}
      className={triggerClass(error, blocked)}
    >
      <span className={muted ? 'text-fg-muted' : undefined}>{shownLabel}</span>
      <span className="pointer-events-none text-fg-muted">▼</span>
    </button>
  );
}

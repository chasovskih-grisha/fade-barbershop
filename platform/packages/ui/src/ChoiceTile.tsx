import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { cn } from './cn';

// Вибір у списку (послуга, барбер, слот, режим) — одна плитка на всю платформу.
// `choiceTileClass` віддає ті самі класи нативним <button>, яким потрібен
// disabled; `ChoiceTile` рендерить div із role="button" для карток зі складним
// вмістом, де кнопка не підходить семантично.
const BASE =
  'rounded-card border min-h-11 p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue';
const SELECTED = 'border-accent bg-accent font-medium text-accent-fg';
const UNSELECTED = 'border-line bg-surface-raised text-fg hover:bg-interactive';

export function choiceTileClass(selected: boolean, className?: string): string {
  return cn(BASE, selected ? SELECTED : UNSELECTED, className);
}

export interface ChoiceTileProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Обраний стан: акцентна плитка замість нейтральної поверхні. */
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  children: ReactNode;
}

export function ChoiceTile({
  selected,
  onSelect,
  disabled = false,
  className,
  children,
  ...rest
}: ChoiceTileProps) {
  const choose = () => {
    if (!disabled) onSelect();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect();
    }
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-pressed={selected}
      aria-disabled={disabled || undefined}
      data-selected={selected ? 'true' : undefined}
      onClick={choose}
      onKeyDown={onKeyDown}
      className={cn(choiceTileClass(selected, className), disabled && 'cursor-not-allowed opacity-60')}
      {...rest}
    >
      {children}
    </div>
  );
}

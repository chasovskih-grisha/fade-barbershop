import type { KeyboardEvent } from 'react';
import type { SelectOption } from './select.types';

/** Стан, який потрібен обробнику клавіш, і дії, які він має право робити. */
export interface SelectKeyContext {
  options: readonly SelectOption[];
  isOpen: boolean;
  activeIndex: number;
  selectedIndex: number;
  open: (index: number) => void;
  close: () => void;
  move: (next: number | ((prev: number) => number)) => void;
  select: (value: string) => void;
}

type KeyHandler = (context: SelectKeyContext) => void;

function clamp(index: number, length: number): number {
  return Math.min(Math.max(index, 0), Math.max(length - 1, 0));
}

// Enter/Space: відкрити на вибраній опції або зафіксувати активну.
const commit: KeyHandler = (context) => {
  if (!context.isOpen) {
    context.open(context.selectedIndex >= 0 ? context.selectedIndex : 0);
    return;
  }
  const option = context.options[context.activeIndex];
  if (!option || option.disabled) return;
  context.select(option.value);
};

const next: KeyHandler = (context) => {
  if (!context.isOpen) {
    context.open(0);
    return;
  }
  context.move((prev) => clamp(prev + 1, context.options.length));
};

const previous: KeyHandler = (context) => {
  if (!context.isOpen) return;
  context.move((prev) => clamp(prev - 1, context.options.length));
};

const first: KeyHandler = (context) => {
  if (context.isOpen) context.move(0);
};

const last: KeyHandler = (context) => {
  if (context.isOpen) context.move(context.options.length - 1);
};

const close: KeyHandler = (context) => context.close();

const KEY_HANDLERS: Readonly<Record<string, KeyHandler>> = {
  Enter: commit,
  ' ': commit,
  ArrowDown: next,
  ArrowUp: previous,
  Escape: close,
  Home: first,
  End: last,
};

/** Обробляє клавіші combobox; невідомі клавіші лишаються браузеру. */
export function handleSelectKeyDown(
  event: KeyboardEvent<HTMLButtonElement>,
  context: SelectKeyContext
): void {
  const handler = KEY_HANDLERS[event.key];
  if (!handler) return;
  event.preventDefault();
  handler(context);
}

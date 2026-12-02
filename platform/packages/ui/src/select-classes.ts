import { cn } from './cn';
import type { SelectOption } from './select.types';

export function triggerClass(error?: string, blocked?: boolean): string {
  return cn(
    'flex h-11 w-full items-center justify-between rounded-input border bg-surface-sunken px-3 text-body text-fg transition-colors',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue',
    error ? 'border-semantic-danger' : 'border-line',
    blocked && 'cursor-not-allowed opacity-50'
  );
}

export function optionClass(isSelected: boolean, isActive: boolean, isDisabled?: boolean): string {
  return cn(
    'cursor-pointer px-3 py-2 text-body text-fg transition-colors',
    isSelected && 'bg-accent/10 font-medium text-accent',
    isActive && 'bg-surface-sunken',
    isDisabled && 'cursor-not-allowed opacity-50'
  );
}

export function displayLabel(
  loading: boolean | undefined,
  selected: SelectOption | undefined,
  placeholder: string | undefined
): string {
  if (loading) return 'Завантаження...';
  return selected ? selected.label : (placeholder ?? 'Виберіть...');
}

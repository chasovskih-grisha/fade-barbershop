import { cn } from './cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-fg shadow-[0_8px_24px_rgba(0,0,0,0.18)] hover:-translate-y-px hover:bg-fg-secondary active:translate-y-0 active:bg-fg-muted',
  secondary:
    'border border-line-strong bg-interactive/80 text-fg shadow-sm hover:-translate-y-px hover:bg-interactive-hover active:translate-y-0 active:bg-interactive-active',
  ghost: 'bg-transparent text-fg hover:bg-interactive active:bg-interactive-hover',
  destructive: 'bg-semantic-danger text-accent-fg hover:opacity-90',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-11 px-4 text-body',
  lg: 'h-12 px-5 text-bodyLg',
};

const ICON_SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 w-8 p-0',
  md: 'h-11 w-11 p-0',
  lg: 'h-12 w-12 p-0',
};

const BASE = [
  'inline-flex items-center justify-center gap-2 rounded-input font-text font-medium',
  'transition-colors duration-150 active:scale-[0.98]',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue',
  'focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base',
  'disabled:pointer-events-none disabled:opacity-50',
].join(' ');

/** Єдиний рецепт кнопки для <button> і для посилань, що виглядають як кнопка. */
export function buttonClass({
  variant = 'primary',
  size = 'md',
  icon = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: boolean;
  className?: string | undefined;
} = {}): string {
  return cn(BASE, VARIANTS[variant], icon ? ICON_SIZES[size] : SIZES[size], className);
}

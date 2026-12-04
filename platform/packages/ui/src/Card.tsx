import type { HTMLAttributes } from 'react';
import { cn } from './cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  /**
   * Outline strength: `default` is the 3:1 control boundary (inputs, focusable
   * controls); `hairline` is the decorative container outline that stays below
   * 3:1 so repeated card grids don't read as a wireframe.
   * @default 'default'
   */
  border?: 'default' | 'hairline';
  /**
   * Padding variant for the card.
   * @default 'md'
   */
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDINGS = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
} as const;

const BORDERS = {
  default: 'border-line',
  hairline: 'border-line-hairline',
} as const;

// Ховер піднімає межу до наступного рівня: hairline → default (3:1), default → strong.
const INTERACTIVE_BORDERS = {
  default: 'hover:border-line-strong',
  hairline: 'hover:border-line',
} as const;

export function Card({
  interactive = false,
  border = 'default',
  padding = 'md',
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      className={cn(
        'rounded-card border bg-surface-raised text-fg',
        BORDERS[border],
        PADDINGS[padding],
        interactive &&
          'cursor-pointer transition-colors hover:bg-surface-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue',
        interactive && INTERACTIVE_BORDERS[border],
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

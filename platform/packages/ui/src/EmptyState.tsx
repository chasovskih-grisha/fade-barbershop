import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';
import { Icon } from './Icon';
import type { IconName } from './icons';

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  iconName?: IconName;
  className?: string;
  /** Optional visual size variant for layout tuning */
  size?: 'sm' | 'md' | 'lg';
}

const SIZES = {
  sm: { box: 'p-6 gap-2', container: 'h-10 w-10', glyph: 16 as const },
  md: { box: 'p-8 gap-3', container: 'h-12 w-12', glyph: 24 as const },
  lg: { box: 'p-12 gap-4', container: 'h-16 w-16', glyph: 24 as const },
};

export function EmptyState({
  title,
  description,
  action,
  icon,
  iconName,
  className,
  size = 'md',
  role = 'region',
  'aria-label': ariaLabel,
  ...rest
}: EmptyStateProps) {
  const { box, container, glyph } = SIZES[size];
  const iconNode = icon ?? (iconName ? <Icon name={iconName} size={glyph} /> : null);

  return (
    <div
      role={role}
      aria-label={ariaLabel || title}
      className={cn(
        'flex flex-col items-center rounded-card border border-line bg-surface-raised text-center shadow-subtle',
        box,
        className
      )}
      {...rest}
    >
      {iconNode ? (
        <div
          className={cn(
            'mb-1 flex items-center justify-center rounded-full border border-line bg-surface-sunken text-fg-muted',
            container
          )}
          aria-hidden="true"
        >
          {iconNode}
        </div>
      ) : null}
      <p
        className={cn(
          'font-display text-fg',
          size === 'lg' ? 'text-h3' : size === 'sm' ? 'text-bodyLg font-semibold' : 'text-h4'
        )}
      >
        {title}
      </p>
      {description ? (
        <p className={cn('text-fg-muted max-w-sm', size === 'lg' ? 'text-bodyLg' : 'text-body')}>
          {description}
        </p>
      ) : null}
      {action ? <div className={cn(size === 'lg' ? 'mt-4' : 'mt-2')}>{action}</div> : null}
    </div>
  );
}

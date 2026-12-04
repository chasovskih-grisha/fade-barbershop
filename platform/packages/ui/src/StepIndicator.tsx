import { cn } from './cn';

export interface StepIndicatorProps {
  steps: string[];
  current: number;
  className?: string;
  /**
   * Optional accessible label for the step indicator list.
   * Defaults to 'Booking steps' or Ukrainian equivalent if not provided.
   */
  'aria-label'?: string;
}

export function StepIndicator({
  steps,
  current,
  className,
  'aria-label': ariaLabel = 'Кроки запису',
}: StepIndicatorProps) {
  return (
    <ol aria-label={ariaLabel} className={cn('flex w-full items-center gap-1.5', className)}>
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={step} className="flex flex-1 items-center">
            <span
              aria-current={active ? 'step' : undefined}
              role={active ? 'status' : undefined}
              aria-label={`${index + 1} з ${steps.length}: ${step}${done ? ' (виконано)' : active ? ' (поточний)' : ''}`}
              className={cn(
                'block h-1.5 w-full rounded-pill transition-all duration-normal',
                active ? 'bg-fg' : done ? 'bg-fg-muted' : 'bg-line'
              )}
            >
              <span className="sr-only">{step}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

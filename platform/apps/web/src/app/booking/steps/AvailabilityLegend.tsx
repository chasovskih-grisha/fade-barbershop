const SWATCH = 'size-3 rounded-micro border';

export function AvailabilityLegend({ freeCount }: { freeCount: number }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-caption text-fg-muted">
      <span className="flex items-center gap-1">
        <span aria-hidden="true" className={`${SWATCH} border-line bg-surface-sunken`} />
        вільно ({freeCount})
      </span>
      <span className="flex items-center gap-1">
        <span aria-hidden="true" className={`${SWATCH} border-line bg-surface-base`} />
        зайнято
      </span>
      <span className="flex items-center gap-1">
        <span aria-hidden="true" className={`${SWATCH} border-transparent bg-accent`} />
        обрано
      </span>
    </div>
  );
}

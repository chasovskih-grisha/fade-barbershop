import tokens from '@fade/design-tokens/tokens.json';

// Тривалості й easing — з tokens.json: зразок не може показувати число,
// якого вже немає в системі.
const EASING = tokens.motion.easing.value;
const TILES = (['fast', 'normal', 'slow'] as const).map((key) => ({
  token: `duration-${key}`,
  ms: tokens.motion.duration[key],
  note:
    key === 'fast'
      ? 'Ховер, колір, межа'
      : key === 'normal'
        ? 'Поява панелей, тостів'
        : 'Великі зміни layout',
}));

/** Три тривалості. Наведіть на зразок — квадрат зсувається. */
export function MotionTiles() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {TILES.map((tile) => (
        <div key={tile.token} className="rounded-card border border-line bg-surface-raised p-4">
          <p className="text-caption font-medium text-fg-muted">
            {tile.token} · {tile.ms}ms
          </p>
          <div className="group mt-3 flex h-24 items-center justify-center rounded-card bg-surface-sunken">
            <span
              className="h-8 w-8 rounded-input bg-interactive transition-transform group-hover:translate-x-4 motion-reduce:transition-none"
              style={{
                transitionDuration: `${tile.ms}ms`,
                transitionTimingFunction: 'var(--motion-easing-standard, ease)',
              }}
            />
          </div>
          <p className="mt-3 text-caption text-fg-secondary">{tile.note}</p>
          <p className="text-caption text-fg-muted">ease-{EASING}</p>
        </div>
      ))}
    </div>
  );
}
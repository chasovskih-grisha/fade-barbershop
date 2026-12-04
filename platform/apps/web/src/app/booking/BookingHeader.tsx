// Шапка флоу запису (T-041): презентаційна — винесена з page.tsx, щоб сторінка
// не перетинала LOC-гейт (ADR 0019) після додавання анонсів і фокус кроків.

export default function BookingHeader({ loading = false }: { loading?: boolean }) {
  return (
    <div
      className="relative rounded-card border border-line-strong/30 bg-surface-sunken p-4 flex items-center justify-between gap-4 shadow-sm"
      aria-busy={loading}
    >
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-surface-raised/10 border border-line-strong/30 flex items-center justify-center text-fg font-semibold shrink-0">
          ✦
        </div>
        <div>
          {/* T-053e: єдиний h1 сторінки — кроки починаються з h2, без пропуску рівня. */}
          <h1 className="sr-only">Онлайн-запис у барбершоп Fade</h1>
          <div className="text-body font-semibold text-fg">Консьєрж-запис Fade</div>
          <div className="text-caption text-fg-secondary">
            Миттєве підтвердження • Без передплат • Напій у подарунок
          </div>
        </div>
      </div>
      <div className="hidden sm:inline-flex items-center gap-1.5 rounded-pill bg-surface-raised/10 text-fg px-3 py-1 text-caption font-semibold">
        60 секунд
      </div>
      {/* T-053as: сторінковий індикатор завантаження — тонка смуга під шапкою. */}
      {loading ? (
        <div
          role="progressbar"
          aria-label="Завантаження кроку запису"
          data-testid="booking-progress"
          className="absolute inset-x-0 bottom-0 h-1 overflow-hidden rounded-b-card bg-surface-raised/20"
        >
          <div className="h-full w-1/3 rounded-pill bg-surface-raised" />
        </div>
      ) : null}
    </div>
  );
}
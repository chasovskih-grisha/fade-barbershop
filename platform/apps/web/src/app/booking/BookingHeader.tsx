// Шапка Floу запису (T-041): презентаційна — винесена з page.tsx, щоб сторінка
// не перетинала LOC-гейт (ADR 0019) після додавання анонсів і фокуса кроків.

export default function BookingHeader() {
  return (
    <section className="rounded-xl border border-border-default/60 bg-surface-sunken p-4 sm:p-6 md:p-8 shadow-sm mb-6">
      <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
        <div className="h-12 w-12 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center text-accent font-semibold shrink-0">
          ✦
        </div>
        <div className="flex-1">
          {/* T-053e: єдиний h1 сторінки — кроки починаються з h2, без пропуску рівня. */}
          <h1 className="sr-only">Онлайн-запис у барбершоп Fade</h1>
          <div className="text-body font-semibold text-fg">Консьєрж-запис Fade</div>
          <p className="text-caption text-fg-secondary">
            Миттєве підтвердження • Без передплат • Напій у подарунок
          </p>
        </div>
      </div>
    </section>
  );
}
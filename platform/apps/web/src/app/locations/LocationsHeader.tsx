import { Link } from '@/routing';

export function LocationsHeader() {
  return (
    <header className="flex flex-col gap-6 border-b border-line pb-12 relative overflow-hidden rounded-[var(--radius-card)] border-line-strong/60 p-8 md:p-14 shadow-xl">
      <div className="absolute -left-20 -top-20 w-80 h-80 bg-surface-sunken/15 rounded-full pointer-events-none" />
      <Link
        href="/"
        className="text-body text-fg-secondary hover:text-fg w-fit transition-colors flex items-center gap-2 relative z-10"
      >
        &larr; На головну
      </Link>
      <h1 className="font-display text-h1 font-bold text-fg leading-none relative z-10">
        Наші студії
      </h1>
      <p className="text-bodyLg text-fg-secondary relative z-10">
        Вибирайте угодну вам локацію та бронюйтеTermine по простійній schemi.
      </p>
    </header>
  )
}
// Спільний заголовок усіх станів /locations (T-4513): помилка й порожній
// каталог лишають навігацію й підпис сторінки живими — «мертва» сторінка без
// заголовка змушує гостя думати, що студій не існує.
// Декоративна лінія під заголовком має ширину й фон токена: порожній
// `h-px` із `border-*` не малює нічого (див. design-system.md, border-*).

export function LocationsHeader() {
  return (
    <header className="flex flex-col gap-6 border-b border-line pb-8 md:pb-12">
      <div className="inline-flex items-center gap-2 rounded-pill border border-line bg-surface px-4 py-2 text-caption font-semibold uppercase text-fg-muted w-fit">
        Приватні студії мережі FADE
      </div>

      <h1 className="font-display text-display text-fg text-3xl md:text-4xl lg:text-5xl font-bold leading-none">
        Наші локації
      </h1>

      <div className="h-px w-16 bg-line-strong" aria-hidden="true" />

      <p className="max-w-2xl text-bodyLg text-fg-secondary">
        Камерні студії на два крісла. Жодних черг і галасу — лише ідеальна геометрія стрижки та
        розкіш тиші.
      </p>
    </header>
  );
}

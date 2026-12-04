const FACTS = [
  { label: 'Версія', value: '1.0 · stage' },
  { label: 'Тема', value: 'Dark-first, monochrome' },
  { label: 'Токени', value: 'tokens.json → CSS / Tailwind' },
  { label: 'Доступність', value: 'WCAG 2.1 AA, контраст-гейт' },
];

/** Обкладинка: навіщо система і на чому стоїть. */
export function DesignSystemHeader() {
  return (
    <header className="rounded-card border border-line bg-surface-raised p-6 md:p-10">
      <p className="text-caption font-medium text-fg-muted">Fade · Design System</p>
      <h1 className="mt-3 max-w-3xl font-display text-h1 text-fg md:text-display">
        Одна візуальна мова для сайту, адмінки та застосунку
      </h1>
      <p className="mt-4 max-w-3xl text-body text-fg-secondary">
        Живий довідник токенів і компонентів платформи. Кожен приклад на цій сторінці зібраний із
        @fade/ui і тих самих змінних, що й продуктові екрани — без локальних копій кольору, відступів
        чи радіусів.
      </p>
      <dl className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {FACTS.map((fact) => (
          <div key={fact.label} className="rounded-card border border-line bg-surface-base px-4 py-3">
            <dt className="text-caption font-medium text-fg-muted">{fact.label}</dt>
            <dd className="mt-1 text-body text-fg">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-caption text-fg-muted">
        Канонічне джерело правил — docs/design-system.md. Значення — packages/design-tokens/tokens.json.
        Компоненти — packages/ui.
      </p>
    </header>
  );
}
const FACTS = [
  { label: 'Версія', value: '1.0 · stage' },
  { label: 'Тема', value: 'Dark-first, monochrome' },
  { label: 'Токени', value: 'tokens.json → CSS' },
  { label: 'Доступність', value: 'WCAG 2.1 AA' },
];

/** Обкладинка: навіщо система і на чому стоїть. */
export function DesignSystemHeader() {
  return (
    <header className="border-b border-line pb-10">
      <p className="text-caption font-medium text-fg-muted">Fade · Design System</p>
      <h1 className="mt-3 max-w-3xl font-display text-h1 text-fg md:text-display">
        Одна візуальна мова для сайту, адмінки та застосунку
      </h1>
      <p className="mt-4 max-w-2xl text-bodyLg text-fg-secondary">
        Живий довідник токенів і компонентів. Кожен приклад зібраний з @fade/ui і тих самих
        змінних, що й продуктові екрани.
      </p>
      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6 md:grid-cols-4">
        {FACTS.map((fact) => (
          <div key={fact.label}>
            <dt className="text-caption text-fg-muted">{fact.label}</dt>
            <dd className="mt-1 text-body text-fg">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-caption text-fg-muted">
        Правила: docs/design-system.md. Значення: packages/design-tokens/tokens.json. Компоненти:
        packages/ui.
      </p>
    </header>
  );
}

interface BarbersEmptyStateProps {
  onReset: () => void;
}

export function BarbersEmptyState({ onReset }: BarbersEmptyStateProps) {
  return (
    <fade-card-premium className="w-full max-w-md p-16 text-center">
      <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center text-accent text-xl">
        🔍
      </div>
      <h3 className="text-h3 font-display font-bold text-fg mb-4">
        Майстрів за вашим запитом не знайдено
      </h3>
      <p className="text-body text-fg-secondary mb-6 max-w-md">
        Спробуйте змінити критерії пошуку або обрати іншу категорію фільтрації, щоб знайти
        потрібного спеціаліста.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="inline-flex rounded-pill bg-accent/10 border border-accent/40 px-6 py-2.5 text-caption font-semibold text-accent-fg transition-colors hover:bg-accent/20 cursor-pointer"
      >
        Скинути фільтри
      </button>
    </fade-card-premium>
  );
}

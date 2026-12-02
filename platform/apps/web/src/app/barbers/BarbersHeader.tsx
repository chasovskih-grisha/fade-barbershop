import type { BarberFilter } from './barbers-filter';
import { ALL_SPECIALTIES } from './barbers-filter';
import { BarberSearch } from './BarberSearch';
import { BarberFilterPill } from './BarberFilterPill';
import { BarberStudioFilter } from './BarberStudioFilter';

interface BarbersHeaderProps {
  activeFilter: BarberFilter;
  onFilterChange: (filter: BarberFilter) => void;
  /** «Усі» плюс спеціалізації завантажених майстрів (T-4853a). */
  specialties?: string[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  barberCount: number;
  studioCount?: number;
  /** Студії мережі: код для фільтра, назва для чипа. */
  studios?: Array<{ code: string; name: string }>;
  activeStudio?: string;
  onStudioChange?: (code: string) => void;
}

export function BarbersHeader({
  activeFilter,
  onFilterChange,
  specialties = [ALL_SPECIALTIES],
  searchQuery,
  onSearchChange,
  barberCount,
  studioCount = 1,
  studios = [],
  activeStudio = 'all',
  onStudioChange,
}: BarbersHeaderProps) {
  // T-4852a: довідник більше не одна студія, тож і підпис не каже «у студії»,
  // коли студій кілька.
  const where = studioCount > 1 ? 'у мережі' : 'у студії';
  return (
    <header className="flex flex-col gap-6 border-b border-border-default/60 pb-12 fade-card-premium p-8 md:p-14">
      <div className="inline-flex items-center gap-2 rounded-pill border border-border-default/40 px-4 py-2 text-caption font-semibold uppercase text-text-muted w-fit">
        Топ-майстри та експерти бренду Fade
      </div>
      <h1 className="font-display text-display font-bold text-text-primary leading-none">
        Архітектори вашого стилю
      </h1>
      {/* T-4854: замість «багаторічного досвіду» й трьох вигаданих цифр — те, що
          сторінка знає напевно: скільки майстрів зараз у списку. */}
      <p className="text-bodyLg text-fg-secondary max-w-3xl">
        Майстри, які зараз працюють {where}: {barberCount}. Оберіть того, хто вам ближчий.
      </p>

      {/* T-4870a: фокус іде ланцюжком, полем пошуку, чипами й аж потім
          картками — тож поле стоїть перед чипами і в розмітці, і на екрані. */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 pt-2">
        <BarberSearch value={searchQuery} onChange={onSearchChange} />
        <div className="flex flex-wrap items-center gap-2.5">
          {specialties.map((specialty) => (
            <BarberFilterPill
              key={specialty}
              active={activeFilter === specialty}
              onClick={() => onFilterChange(specialty)}
            >
              {specialty === ALL_SPECIALTIES ? `Усі (${barberCount})` : specialty}
            </BarberFilterPill>
          ))}
        </div>
      </div>

      {/* T-4852a продовжений: коли студій більше однієї, гість обирає свою
          заголовком, а не скролом повз чужі міста. */}
      {onStudioChange && (
        <BarberStudioFilter
          studios={studios}
          activeStudio={activeStudio}
          onChange={onStudioChange}
        />
      )}
    </header>
  );
}

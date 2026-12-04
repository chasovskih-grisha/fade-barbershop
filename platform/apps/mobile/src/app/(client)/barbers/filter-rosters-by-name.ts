import type { StudioRoster } from '../../../lib/api/studio-roster';
import { matchesSearch } from '../../../lib/search-text';

/**
 * T-4857b: поле звужує картки майстрів, а не заголовки студій. Студія без
 * жодного збігу не лишає порожнього заголовка; порядок студій і людей з payload
 * зберігається.
 */
export function filterRostersByNames(studios: StudioRoster[], query: string): StudioRoster[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return studios;

  return studios
    .map((studio) => ({
      ...studio,
      barbers: studio.barbers.filter((barber) => matchesSearch(barber.name, needle)),
    }))
    .filter((studio) => studio.barbers.length > 0);
}

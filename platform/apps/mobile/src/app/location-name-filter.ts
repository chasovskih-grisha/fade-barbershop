import type { LocationDto } from '../lib/api/locations';
import { matchesSearch } from '../lib/search-text';

/**
 * T-4828b: поле звужує вже завантажені картки студій — те саме правило, що на
 * сайті (T-4828a). Збіг за назвою або адресою без регістру й зайвих пробілів;
 * порожній запит повертає весь payload, тож жодна студія не губиться.
 */
export function filterLocationsByNameOrStreet(
  locations: LocationDto[],
  query: string
): LocationDto[] {
  if (!query.trim()) return locations;

  return locations.filter((location) => {
    const fields = [location.name, location.address, location.addressParts?.street ?? ''];
    return fields.some((field) => matchesSearch(field, query));
  });
}

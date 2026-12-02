// T-4822a: відстань до студії — це факт із координат запису (`lat`/`lng`), а не
// обіцянка «поруч». Точка без координат не отримує нуля кілометрів: вона
// просто не має відстані.

export interface Point {
  lat: number;
  lng: number;
}

const EARTH_KM = 6371;
const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

/** Велике коло в кілометрах; `null`, коли координати не число. */
export function distanceKm(from: Point, to: Point): number | null {
  const coordinates = [from.lat, from.lng, to.lat, to.lng];
  if (!coordinates.every((value) => Number.isFinite(value))) return null;
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Найближча студія першою; записи без координат лишаються в кінці. */
export function sortByDistance<T extends Point>(items: T[], from: Point): T[] {
  return items
    .map((item, index) => ({ item, index, km: distanceKm(from, item) }))
    .sort((left, right) => {
      if (left.km === null && right.km === null) return left.index - right.index;
      if (left.km === null) return 1;
      if (right.km === null) return -1;
      return left.km - right.km;
    })
    .map((entry) => entry.item);
}

/** Підпис відстані: кілометри з одним знаком до 10 км, далі — цілі. */
export function formatDistanceKm(km: number | null): string | null {
  if (km === null || !Number.isFinite(km)) return null;
  if (km < 1) return `${Math.round(km * 1000)} м`;
  return km < 10 ? `${km.toFixed(1)} км` : `${Math.round(km)} км`;
}

/** Найближча студія до точки; `null`, коли жоден запис не має координат. */
export function nearestLocation<T extends Point>(items: T[], from: Point): T | null {
  let best: T | null = null;
  let bestKm = Infinity;
  for (const item of items) {
    const km = distanceKm(from, item);
    if (km !== null && km < bestKm) {
      bestKm = km;
      best = item;
    }
  }
  return best;
}

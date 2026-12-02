export interface Coordinates {
  lat: number;
  lng: number;
}

/** Great-circle distance in kilometres; null when a coordinate is unusable. */
export function distanceKm(from: Coordinates, to: Coordinates): number | null {
  if (![from.lat, from.lng, to.lat, to.lng].every(Number.isFinite)) return null;
  const radius = 6371;
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * radius * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Nearest first, keeping unknown distances at the tail in their original order. */
export function sortByDistance<T extends Coordinates>(items: T[], from: Coordinates): T[] {
  return [...items]
    .map((item) => ({ item, km: distanceKm(from, item) }))
    .sort((left, right) => (left.km ?? Infinity) - (right.km ?? Infinity))
    .map(({ item }) => item);
}

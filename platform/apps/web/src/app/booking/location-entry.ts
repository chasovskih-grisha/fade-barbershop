import type { Location } from '@/lib/api/locations';
import type { LoadableItem } from '@/lib/api/loadable';

/**
 * Location id the booking flow should start with, or null when the canonical
 * code is unknown, the location is inactive, or the API failed. Callers must
 * not substitute another location (T-4532): a missing id means an explicit
 * 404/choice state.
 */
export function bookingLocationId(result: LoadableItem<Location>): string | null {
  return result.state === 'ok' && result.data.active ? result.data.id : null;
}

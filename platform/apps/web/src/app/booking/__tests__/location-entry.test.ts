import { bookingLocationId } from '../location-entry';
import type { Location } from '@/lib/api/locations';
import type { LoadableItem } from '@/lib/api/loadable';

const active = { id: 'loc-1', code: 'podil', active: true } as Location;
const inactive = { id: 'loc-2', code: 'old', active: false } as Location;

describe('bookingLocationId (T-4532)', () => {
  it('starts the flow at the resolved active location', () => {
    expect(bookingLocationId({ state: 'ok', data: active })).toBe('loc-1');
  });

  it('does not substitute an inactive location', () => {
    expect(bookingLocationId({ state: 'ok', data: inactive })).toBeNull();
  });

  it('returns null for an unknown code', () => {
    expect(bookingLocationId({ state: 'notFound' })).toBeNull();
  });

  it('returns null when the API fails', () => {
    const failed: LoadableItem<Location> = { state: 'error', message: 'boom' };
    expect(bookingLocationId(failed)).toBeNull();
  });
});

import {
  distanceKm,
  formatDistanceKm,
  nearestLocation,
  sortByDistance,
} from '../location-distance';

const kyiv = { lat: 50.4501, lng: 30.5234 };
const lviv = { lat: 49.8397, lng: 24.0297 };

describe('location-distance — відстань із координат запису', () => {
  it('measures the great-circle distance between two studios', () => {
    const km = distanceKm(kyiv, lviv);
    expect(km).not.toBeNull();
    expect(km as number).toBeGreaterThan(440);
    expect(km as number).toBeLessThan(490);
  });

  it('refuses a distance for a record without coordinates', () => {
    expect(distanceKm(kyiv, { lat: Number.NaN, lng: 24 })).toBeNull();
  });

  it('puts the nearest studio first and keeps coordinate-less rows last', () => {
    const sorted = sortByDistance(
      [
        { id: 'lviv', ...lviv },
        { id: 'nowhere', lat: Number.NaN, lng: Number.NaN },
        { id: 'kyiv', ...kyiv },
      ],
      kyiv
    );
    expect(sorted.map((entry) => entry.id)).toEqual(['kyiv', 'lviv', 'nowhere']);
  });

  it('formats metres, single kilometres and whole kilometres', () => {
    expect(formatDistanceKm(0.4)).toBe('400 м');
    expect(formatDistanceKm(2.35)).toBe('2.4 км');
    expect(formatDistanceKm(470.2)).toBe('470 км');
    expect(formatDistanceKm(null)).toBeNull();
  });
});

describe('nearestLocation — пін найближчої студії', () => {
  it('picks the closest record and ignores rows without coordinates', () => {
    const nearest = nearestLocation(
      [
        { id: 'lviv', ...lviv },
        { id: 'nowhere', lat: Number.NaN, lng: Number.NaN },
        { id: 'kyiv', ...kyiv },
      ],
      kyiv
    );
    expect(nearest?.id).toBe('kyiv');
  });

  it('returns null when no record has coordinates', () => {
    expect(nearestLocation([{ id: 'nowhere', lat: Number.NaN, lng: Number.NaN }], kyiv)).toBeNull();
  });
});

import { distanceKm, sortByDistance } from './distance';

describe('mobile distance', () => {
  it('measures Kyiv to Lviv roughly', () => {
    const km = distanceKm({ lat: 50.45, lng: 30.52 }, { lat: 49.84, lng: 24.03 });
    expect(km).not.toBeNull();
    expect(km!).toBeGreaterThan(400);
    expect(km!).toBeLessThan(500);
  });

  it('sorts nearest first and keeps bad coordinates last', () => {
    const sorted = sortByDistance(
      [
        { id: 'lviv', lat: 49.84, lng: 24.03 },
        { id: 'bad', lat: Number.NaN, lng: 0 },
        { id: 'kyiv', lat: 50.45, lng: 30.52 },
      ],
      { lat: 50.45, lng: 30.52 }
    );
    expect(sorted.map((item) => item.id)).toEqual(['kyiv', 'lviv', 'bad']);
  });
});

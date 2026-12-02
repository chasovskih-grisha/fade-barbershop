import { fetchBarberAcrossStudios, fetchStudiosOfBarber } from './studio-roster';
import { fetchBarbers } from './barbers';
import { fetchLocations } from './locations';
import { barber, location } from './studio-roster.fixtures';

jest.mock('./barbers', () => {
  const actual = jest.requireActual('./barbers');
  return { ...actual, fetchBarbers: jest.fn() };
});
jest.mock('./locations', () => ({ fetchLocations: jest.fn() }));

describe('fetchBarberAcrossStudios (T-4867)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('finds a barber who only works at the second studio', async () => {
    (fetchLocations as jest.Mock).mockResolvedValueOnce([
      { ...location('loc-kyiv', 'Fade Kyiv'), addressParts: { city: 'Київ' } },
      { ...location('loc-lviv', 'Fade Lviv'), addressParts: { city: 'Львів' } },
    ]);
    (fetchBarbers as jest.Mock)
      .mockResolvedValueOnce([barber('b1', 'Тарас')])
      .mockResolvedValueOnce([barber('b2', 'Іван')]);

    const result = await fetchBarberAcrossStudios('b2');

    expect(result?.barber.name).toBe('Іван');
    expect(result?.barber.locationName).toBe('Fade Lviv');
    expect(result?.studios.map((studio) => studio.code)).toEqual(['LOC-LVIV']);
  });

  it('keeps an inactive master reachable and names every studio', async () => {
    (fetchLocations as jest.Mock).mockResolvedValueOnce([
      location('loc-kyiv', 'Fade Kyiv'),
      location('loc-lviv', 'Fade Lviv'),
    ]);
    (fetchBarbers as jest.Mock)
      .mockResolvedValueOnce([barber('b1', 'Петро', { active: false })])
      .mockResolvedValueOnce([barber('b1', 'Петро', { active: false })]);

    const result = await fetchBarberAcrossStudios('B1');

    expect(result?.barber.active).toBe(false);
    expect(result?.studios.map((studio) => studio.name)).toEqual(['Fade Kyiv', 'Fade Lviv']);
  });

  it('returns null for a person no studio rostered', async () => {
    (fetchLocations as jest.Mock).mockResolvedValueOnce([location('loc-kyiv', 'Fade Kyiv')]);
    (fetchBarbers as jest.Mock).mockResolvedValueOnce([barber('b1', 'Тарас')]);

    expect(await fetchBarberAcrossStudios('b9')).toBeNull();
  });
});

describe('fetchStudiosOfBarber (T-4861b)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns only the studios whose roster holds the person', async () => {
    (fetchLocations as jest.Mock).mockResolvedValueOnce([
      { ...location('loc-kyiv', 'Fade Kyiv'), addressParts: { city: 'Київ' } },
      location('loc-lviv', 'Fade Lviv'),
    ]);
    (fetchBarbers as jest.Mock)
      .mockResolvedValueOnce([barber('b1', 'Тарас')])
      .mockResolvedValueOnce([barber('b2', 'Іван')]);

    const studios = await fetchStudiosOfBarber('b1');

    expect(studios.map((studio) => studio.code)).toEqual(['LOC-KYIV']);
    expect(studios[0]?.city).toBe('Київ');
  });

  it('returns nothing for a person with no assignment', async () => {
    (fetchLocations as jest.Mock).mockResolvedValueOnce([location('loc-kyiv', 'Fade Kyiv')]);
    (fetchBarbers as jest.Mock).mockResolvedValueOnce([barber('b1', 'Тарас')]);

    expect(await fetchStudiosOfBarber('b9')).toEqual([]);
  });
});

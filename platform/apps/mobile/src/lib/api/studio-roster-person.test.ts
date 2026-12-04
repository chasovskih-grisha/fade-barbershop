import { fetchBarberAcrossStudios, fetchStudiosOfBarber } from './studio-roster';

const mockFetch = jest.fn();
const reply = (body: unknown) => mockFetch.mockResolvedValueOnce({ ok: true, json: async () => body });
const barber = (id: string, name: string, extra: Record<string, unknown> = {}) => ({ id, name, ...extra });

const roster = () => [
  { code: 'LOC-KYIV', name: 'Fade Kyiv', city: 'Київ', barbers: [barber('b1', 'Тарас')] },
  { code: 'LOC-LVIV', name: 'Fade Lviv', city: 'Львів', barbers: [barber('b2', 'Іван')] },
];

describe('fetchBarberAcrossStudios (T-4867)', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    global.fetch = mockFetch as unknown as typeof fetch;
  });

  it('finds a barber who only works at the second studio in one roster request', async () => {
    reply(roster());

    const result = await fetchBarberAcrossStudios('b2');

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(result?.barber.name).toBe('Іван');
    expect(result?.barber.locationName).toBe('Fade Lviv');
    expect(result?.studios.map((studio) => studio.code)).toEqual(['LOC-LVIV']);
  });

  it('keeps an inactive master reachable and names every studio', async () => {
    reply([
      { code: 'LOC-KYIV', name: 'Fade Kyiv', city: null, barbers: [barber('b1', 'Петро', { active: false })] },
      { code: 'LOC-LVIV', name: 'Fade Lviv', city: null, barbers: [barber('b1', 'Петро', { active: false })] },
    ]);

    const result = await fetchBarberAcrossStudios('B1');

    expect(result?.barber.active).toBe(false);
    expect(result?.studios.map((studio) => studio.name)).toEqual(['Fade Kyiv', 'Fade Lviv']);
  });

  it('returns null for a person no studio rostered', async () => {
    reply(roster());

    expect(await fetchBarberAcrossStudios('b9')).toBeNull();
  });
});

describe('fetchStudiosOfBarber (T-4861b)', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    global.fetch = mockFetch as unknown as typeof fetch;
  });

  it('returns only the studios whose roster holds the person', async () => {
    reply(roster());

    const studios = await fetchStudiosOfBarber('b1');

    expect(studios.map((studio) => studio.code)).toEqual(['LOC-KYIV']);
    expect(studios[0]?.city).toBe('Київ');
  });

  it('returns nothing for a person with no assignment', async () => {
    reply(roster());

    expect(await fetchStudiosOfBarber('b9')).toEqual([]);
  });
});

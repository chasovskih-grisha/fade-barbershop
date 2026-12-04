import { fetchBarbersByStudio } from './studio-roster';

const mockFetch = jest.fn();

const reply = (body: unknown, ok = true) =>
  mockFetch.mockResolvedValueOnce({ ok, json: async () => body });

const barber = (id: string, name: string, extra: Record<string, unknown> = {}) => ({
  id,
  name,
  ...extra,
});

describe('fetchBarbersByStudio (T-4852b)', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    global.fetch = mockFetch as unknown as typeof fetch;
  });

  it('reads the whole network in one request and keeps a shared barber in both studios', async () => {
    reply([
      { code: 'KYI-01', name: 'Fade Kyiv', city: 'Київ', barbers: [barber('b1', 'Тарас'), barber('b2', 'Іван')] },
      { code: 'LVI-01', name: 'Fade Lviv', city: 'Львів', barbers: [barber('b1', 'Тарас'), barber('b3', 'Олег')] },
    ]);

    const result = await fetchBarbersByStudio();

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(String(mockFetch.mock.calls[0]?.[0])).toContain('/booking/roster');
    expect(result.map((studio) => studio.name)).toEqual(['Fade Kyiv', 'Fade Lviv']);
    expect(result[0]?.barbers.map((b) => b.name)).toEqual(['Тарас', 'Іван']);
    expect(result[1]?.barbers.map((b) => b.name)).toEqual(['Тарас', 'Олег']);
  });

  it('drops a studio with no listed barbers, an inactive master and the "any" option', async () => {
    reply([
      { code: 'KYI-01', name: 'Fade Kyiv', city: null, barbers: [barber('b4', 'Петро', { active: false }), barber('', 'Будь-який', { any: true })] },
      { code: 'LVI-01', name: 'Fade Lviv', city: null, barbers: [barber('b3', 'Олег')] },
    ]);

    const result = await fetchBarbersByStudio();

    expect(result.map((studio) => studio.name)).toEqual(['Fade Lviv']);
    expect(result[0]?.barbers.map((b) => b.id)).toEqual(['b3']);
  });

  it('fails loudly when the roster cannot be loaded', async () => {
    reply({}, false);

    await expect(fetchBarbersByStudio()).rejects.toThrow('Failed to fetch roster');
  });
});

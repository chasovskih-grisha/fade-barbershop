import { getBarbersForLocation } from '../location-staff';
import { loadList } from '../http';
import { empty, failed, ok } from '../loadable';

// T-4836a: майстри студії питаються за її `locationId`; варіант «Будь-який
// барбер» у регіон не потрапляє; порожній і збійний стан відрізняються.

jest.mock('../http', () => ({ loadList: jest.fn() }));

const mockedLoad = loadList as jest.MockedFunction<typeof loadList>;

describe('getBarbersForLocation (T-4836a)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('запит несе locationId студії', async () => {
    mockedLoad.mockResolvedValue(ok([{ id: 'ivan', name: 'Іван', active: true }]));

    await getBarbersForLocation('loc-lviv');

    expect(mockedLoad).toHaveBeenCalledWith('/booking/barbers/loc-lviv');
  });

  it('варіант «Будь-який» не стає майстром', async () => {
    mockedLoad.mockResolvedValue(
      ok([
        { id: 'any', name: 'Будь-який', any: true },
        { id: 'ivan', name: 'Іван', active: true },
      ])
    );

    const result = await getBarbersForLocation('loc-kyiv');

    expect(result.state).toBe('ok');
    expect(result.state === 'ok' && result.data.map((barber) => barber.id)).toEqual(['ivan']);
  });

  it('порожня відповідь — empty, збій — failed', async () => {
    mockedLoad.mockResolvedValueOnce(ok([])).mockResolvedValueOnce(failed('boom'));

    await expect(getBarbersForLocation('loc-kyiv')).resolves.toEqual(empty());
    await expect(getBarbersForLocation('loc-kyiv')).resolves.toMatchObject({
      state: 'error',
    });
  });
});

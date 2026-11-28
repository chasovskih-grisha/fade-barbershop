// T-4870: картка звичного місця на профілі застосунку спирається на реальний
// PATCH /identity/profile/usual-chair. Тест тримає саме контракт запиту:
// адресу, метод, тіло пари і розбір відповіді, а не форму обʼєкта-заглушки.
import { apiBase } from './api-base';
import { updateProfileUsualChair } from './usual-chair';

const PODIL = '018f2b9c-1111-7aaa-8bbb-000000000001';
const IGOR = '018f2b9c-2222-7aaa-8bbb-000000000001';

const reply = (body: unknown, ok = true) =>
  ({ ok, json: async () => body }) as unknown as Response;

describe('updateProfileUsualChair (T-4870)', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('надсилає PATCH з парою і повертає збережене', async () => {
    fetchMock.mockResolvedValueOnce(reply({ usualChair: { locationId: PODIL, barberId: IGOR } }));

    const saved = await updateProfileUsualChair({ locationId: PODIL, barberId: IGOR });

    expect(saved).toEqual({ locationId: PODIL, barberId: IGOR });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${apiBase()}/identity/profile/usual-chair`);
    expect(init.method).toBe('PATCH');
    expect(JSON.parse(String(init.body))).toEqual({ locationId: PODIL, barberId: IGOR });
    expect(init.credentials).toBe('include');
  });

  it('порожня відповідь лишається порожнім вибором, а не помилкою', async () => {
    fetchMock.mockResolvedValueOnce(reply({}));

    expect(await updateProfileUsualChair({ locationId: null, barberId: null })).toEqual({
      locationId: null,
      barberId: null,
    });
  });

  it('невдалий PATCH — це помилка, яку картка показує як «Не вдалося зберегти»', async () => {
    fetchMock.mockResolvedValueOnce(reply({ message: 'nope' }, false));

    await expect(updateProfileUsualChair({ locationId: PODIL, barberId: null })).rejects.toThrow(
      'Failed to update usual chair'
    );
  });
});

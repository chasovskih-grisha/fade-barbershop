// T-053g: створення запису — мутація без ключа ідемпотентності, тож повтор
// на 503 подвоїв би запис. Читальні запити повторюються, цей — ні.
import { confirmBooking } from '../bookingApi';

const INPUT = {
  locationId: 'loc-1',
  serviceId: 'svc-1',
  date: '2026-12-01',
  start: '10:00',
  end: '11:00',
};

describe('bookingApi.confirmBooking — без повторів', () => {
  afterEach(() => jest.restoreAllMocks());

  it('після 503 не надсилає запит удруге', async () => {
    const fetchMock = jest.fn(() =>
      Promise.resolve({ ok: false, status: 503, json: () => Promise.resolve({}) })
    );
    global.fetch = fetchMock as unknown as typeof fetch;

    await expect(confirmBooking(INPUT)).rejects.toThrow('API error 503');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('показує текст блокування з сервера, а не голий статус', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: false,
        status: 409,
        json: () =>
          Promise.resolve({
            code: 'BOOKING_BLOCKED',
            blocks: [{ code: 'min_lead_time', message: 'Онлайн-запис можливий не раніше ніж за 60 хв до початку' }],
          }),
      })
    ) as unknown as typeof fetch;

    await expect(confirmBooking(INPUT)).rejects.toThrow(
      'Онлайн-запис можливий не раніше ніж за 60 хв до початку'
    );
  });
});

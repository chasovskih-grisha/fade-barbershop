import { render, screen } from '@testing-library/react';
import { LocationPrices } from '../LocationPrices';
import { getPricesForLocation, type LocationPrice } from '@/lib/api/location-prices';
import { empty, failed, ok } from '@/lib/api/loadable';

// T-4837a: регіон цін питає саме цю студію, показує назву, тривалість і ту
// ціну, яку повернув API, а порожній каталог не малює заголовка.

jest.mock('@/lib/api/location-prices', () => ({ getPricesForLocation: jest.fn() }));

const mockedLoad = getPricesForLocation as jest.MockedFunction<typeof getPricesForLocation>;

const price = (id: string, name: string, [duration, value]: [number, number]): LocationPrice => ({
  id,
  name,
  duration,
  price: value,
});

const paint = async (locationId: string, prices: LocationPrice[] = []) => {
  mockedLoad.mockResolvedValue(prices.length === 0 ? empty() : ok(prices));
  return render(await LocationPrices({ locationId }));
};

describe('Ціни студії (T-4837a)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('питає цю студію й показує обидві ціни з тривалістю', async () => {
    await paint('loc-lviv', [price('srv-1', 'Стрижка', [30, 350]), price('srv-2', 'Борода', [20, 200])]);

    expect(mockedLoad).toHaveBeenCalledWith('loc-lviv');
    expect(screen.getByText('Послуги та ціни')).toBeTruthy();
    expect(screen.getByText('Стрижка')).toBeTruthy();
    expect(screen.getByText('Борода')).toBeTruthy();
    expect(screen.getByText('350 ₴')).toBeTruthy();
    expect(screen.getByText('200 ₴')).toBeTruthy();
    expect(screen.getByText('30 хв')).toBeTruthy();
    expect(screen.getByText('20 хв')).toBeTruthy();
  });

  it('не показує ціну іншої студії', async () => {
    await paint('loc-kyiv', [price('srv-1', 'Стрижка', [30, 450])]);

    expect(screen.getByText('450 ₴')).toBeTruthy();
    expect(screen.queryByText('350 ₴')).toBeNull();
  });

  it('порожній каталог не лишає ні заголовка, ні рядків', async () => {
    const { container } = await paint('loc-lviv');

    expect(container.textContent).toBe('');
    expect(container.querySelector('section')).toBeNull();
  });

  it('невдалий запит не малює регіон', async () => {
    mockedLoad.mockResolvedValue(failed('Сервіс недоступний.'));
    const { container } = render(await LocationPrices({ locationId: 'loc-lviv' }));

    expect(container.textContent).toBe('');
  });

  it('нульова ціна каже «уточнюється», а не вигадує число', async () => {
    await paint('loc-lviv', [price('srv-3', 'Дитяча стрижка', [20, 0])]);

    expect(screen.getByText('Ціна уточнюється')).toBeTruthy();
    expect(screen.queryByText('0 ₴')).toBeNull();
  });
});

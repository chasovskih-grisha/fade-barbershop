// Структура заголовків флоу (T-053e): сторінка має рівно один h1, а кожен крок
// починається з h2 — без пропуску рівня (WCAG 1.3.1, axe heading-order).
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import BookingPage from '../page';

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('../../hooks/useNearestLocations', () => ({
  useNearestLocations: () => ({
    data: {
      city: null,
      sortedByDistance: false,
      locations: [
        {
          id: 'loc-1',
          code: 'LC',
          name: 'Сіті Лейк',
          address: 'вул. Тестова',
          phone: null,
          distanceKm: null,
        },
      ],
    },
    loading: false,
    error: false,
    status: 'idle',
    retryGeo: jest.fn(),
    clearGeo: jest.fn(),
    refresh: jest.fn(),
  }),
}));
jest.mock('../../components/GeoLocationBanner', () => () => null);

function resp(data: unknown): Promise<Response> {
  return Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve(data),
    headers: new Headers(),
  } as unknown as Response);
}

describe('Booking flow — структура заголовків (T-053e)', () => {
  beforeEach(() => {
    // @ts-expect-error - mocking global fetch
    global.fetch = jest.fn((url: string) => {
      if (url.includes('/booking/services/'))
        return resp([{ id: 'svc-1', name: 'Стрижка', duration: 50, price: 600 }]);
      if (url.includes('/booking/barbers/')) return resp([{ id: '', name: '', any: true }]);
      return resp([]);
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('має рівно один h1 — назву сторінки запису', () => {
    render(<BookingPage />);
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('Онлайн-запис у барбершоп Fade');
  });

  it('тримає h1 невидимим, щоб крок був єдиним видимим заголовком', () => {
    render(<BookingPage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('sr-only');
  });

  it('починає кожен крок із h2, не пропускаючи рівень', async () => {
    render(<BookingPage />);
    expect(screen.getByRole('heading', { level: 2, name: 'Оберіть локацію' })).toBeInTheDocument();
    fireEvent.click(await screen.findByTestId('location-card-loc-1'));
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Оберіть послугу' })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });
});

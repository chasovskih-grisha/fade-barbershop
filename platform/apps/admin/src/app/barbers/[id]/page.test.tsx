import { render, screen } from '@testing-library/react';
import BarberHubPage from './page';

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'b1' }),
  useRouter: () => ({ push: jest.fn() }),
}));

const BARBER = {
  id: 'b1',
  name: 'Олег',
  phone: '+380501112233',
  active: true,
  selfSchedule: true,
  photo: null,
};

function mockFetch(barber: typeof BARBER, staff: { barberId: string }[] = [{ barberId: 'b1' }]) {
  global.fetch = jest.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    const data = url.includes('/availability/')
      ? { windows: [{ dayOfWeek: 1, start: '10:00', end: '18:00' }] }
      : url.endsWith('/staff')
        ? staff
        : url.includes('/barber-service/')
          ? { services: [{ serviceId: 's1' }] }
          : url === '/admin/barbers'
            ? [barber]
            : url === '/admin/locations'
              ? [{ id: 'l1', name: 'Поділ' }]
              : url === '/admin/services'
                ? [
                    {
                      id: 's1',
                      name: 'Стрижка',
                      active: true,
                      prices: [{ locationId: 'l1', active: true }],
                    },
                  ]
                : [];
    return { ok: true, json: async () => data } as Response;
  }) as unknown as typeof fetch;
}

describe('BarberHubPage — хаб барбера (T-4527a)', () => {
  it('показує шапку, тиждень графіка й послуги з матриці', async () => {
    mockFetch(BARBER);
    render(<BarberHubPage />);

    expect(await screen.findByRole('heading', { name: 'Олег' })).toBeInTheDocument();
    expect(screen.getByText('Активний')).toBeInTheDocument();
    expect(screen.getByText('Самопогоджує графік')).toBeInTheDocument();
    expect(screen.getByText('Поділ')).toBeInTheDocument();
    expect(await screen.findByText('Понеділок')).toBeInTheDocument();
    expect(screen.getByText('10:00–18:00')).toBeInTheDocument();
    expect(await screen.findByText('Стрижка')).toBeInTheDocument();
  });

  it('показує деактивованого барбера без локації без вигаданого графіка', async () => {
    mockFetch({ ...BARBER, active: false }, []);
    render(<BarberHubPage />);

    expect(await screen.findByText('Деактивований')).toBeInTheDocument();
    expect(screen.getByText('Без локації')).toBeInTheDocument();
    expect(screen.getByText('Графік не заповнено.')).toBeInTheDocument();
    expect(screen.getByText('Немає послуг')).toBeInTheDocument();
  });
});

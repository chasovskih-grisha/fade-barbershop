import { render, screen } from '@testing-library/react';
import ServiceDetailPage from './page';

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 's1' }),
  useRouter: () => ({ push: jest.fn() }),
}));

const SERVICE = {
  id: 's1',
  name: 'Батько + син',
  description: null,
  category: 'Package',
  duration: 90,
  parallelDuration: 50,
  active: true,
  prices: [{ locationId: 'l1', amount: 900, active: true }],
  locations: [{ id: 'l1', name: 'Поділ' }],
};

function mockFetch(assignedBarbers: { barberId: string; active: boolean }[]) {
  global.fetch = jest.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    const data =
      url === '/admin/services'
        ? [SERVICE]
        : url === '/admin/locations'
          ? [{ id: 'l1', name: 'Поділ' }]
          : url === '/admin/barbers'
            ? [{ id: 'b1', name: 'Олег' }]
            : url.includes('/barber-service/')
              ? { barbers: assignedBarbers }
              : [];
    return { ok: true, json: async () => data } as Response;
  }) as unknown as typeof fetch;
}

describe('ServiceDetailPage — картка послуги (T-4526a)', () => {
  it('показує шапку, тривалості й ціну локації', async () => {
    mockFetch([{ barberId: 'b1', active: true }]);
    render(<ServiceDetailPage />);

    expect(await screen.findByRole('heading', { name: 'Батько + син' })).toBeInTheDocument();
    expect(screen.getByText('90 хв')).toBeInTheDocument();
    expect(screen.getByText(/900/)).toBeInTheDocument();
  });

  it('порожня матриця показує дефолт «усі барбери»', async () => {
    mockFetch([]);
    render(<ServiceDetailPage />);

    expect(await screen.findByText('усі барбери')).toBeInTheDocument();
  });

  it('призначений барбер веде на свій профіль', async () => {
    mockFetch([{ barberId: 'b1', active: true }]);
    render(<ServiceDetailPage />);

    expect(await screen.findByRole('link', { name: 'Олег' })).toHaveAttribute(
      'href',
      '/barbers?barber=b1'
    );
  });
});

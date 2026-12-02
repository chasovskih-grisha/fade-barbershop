import { render } from '@testing-library/react';
import ServiceDetailPage from '../[service-slug]/page';
import * as catalogApi from '@/lib/api/catalog';

// T-250: канонічна сторінка /services/{slug} несе справжню послугу з ціною,
// Service/FAQ-розмітку й canonical саме цієї сторінки; невідомий slug — notFound,
// а не порожній екран.

jest.mock('@/lib/api/catalog');

const mockNotFound = jest.fn(() => {
  throw new Error('NEXT_NOT_FOUND');
});
jest.mock('next/navigation', () => ({
  notFound: () => mockNotFound(),
  useRouter: () => ({ refresh: jest.fn() }),
}));

const SERVICE = {
  id: 'svc-1',
  name: 'Чоловіча стрижка',
  duration: 45,
  price: 600,
  description: 'Класична стрижка з миттям та укладкою',
};

const params = (slug: string) => ({ params: Promise.resolve({ 'service-slug': slug }) });

describe('ServiceDetailPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(catalogApi, 'getServices').mockResolvedValue({ state: 'ok', data: [SERVICE] });
    jest.spyOn(catalogApi, 'getBarbersForService').mockResolvedValue({ state: 'empty' } as never);
    jest.spyOn(catalogApi, 'getSlotsForService').mockResolvedValue({ state: 'empty' } as never);
  });

  it('renders the Service JSON-LD for the requested slug and price', async () => {
    const jsx = await ServiceDetailPage(params('svc-1'));
    const { container } = render(jsx);

    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).toBeInTheDocument();
    const graph = JSON.parse(script!.textContent!);
    const service = graph['@graph'].find(
      (node: { '@type': string }) => node['@type'] === 'Service'
    );
    expect(service.name).toBe('Чоловіча стрижка');
    expect(service.offers.price).toBe(600);
    expect(service.offers.url).toContain('/services/svc-1');
  });

  it('builds canonical metadata from the service name and slug', async () => {
    // metadata.ts читає хост на завантаженні модуля, тому беремо його з env до імпорту.
    jest.resetModules();
    process.env.NEXT_PUBLIC_SITE_URL = 'https://fade.com.ua';
    const catalog = await import('@/lib/api/catalog');
    jest.spyOn(catalog, 'getServices').mockResolvedValue({ state: 'ok', data: [SERVICE] });
    const { generateMetadata: buildMetadata } = await import('../[service-slug]/page');
    const metadata = await buildMetadata(params('svc-1'));
    delete process.env.NEXT_PUBLIC_SITE_URL;

    expect(metadata.title).toContain('Чоловіча стрижка');
    expect(metadata.alternates?.canonical).toBe('https://fade.com.ua/services/svc-1');
  });

  it('sends an unknown slug to notFound instead of rendering an empty page', async () => {
    await expect(ServiceDetailPage(params('no-such-service'))).rejects.toThrow('NEXT_NOT_FOUND');
    expect(mockNotFound).toHaveBeenCalled();
  });
});

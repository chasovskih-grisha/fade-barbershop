import { render } from '@testing-library/react';
import ServiceDetailPage from '../[service-slug]/page';
import * as catalogApi from '@/lib/api/catalog';

jest.mock('@/lib/api/catalog');
jest.mock('next/navigation', () => ({ notFound: () => { throw new Error('NEXT_NOT_FOUND'); } }));

const SERVICE = { id: 'svc-1', name: 'Чоловіча стрижка', duration: 45, price: 600, description: 'x' };

it('prints jsonld graph', async () => {
  jest.spyOn(catalogApi, 'getServices').mockResolvedValue({ state: 'ok', data: [SERVICE] } as never);
  jest.spyOn(catalogApi, 'getBarbersForService').mockResolvedValue({ state: 'empty' } as never);
  jest.spyOn(catalogApi, 'getSlotsForService').mockResolvedValue({ state: 'empty' } as never);
  const jsx = await ServiceDetailPage({ params: Promise.resolve({ 'service-slug': 'svc-1' }) });
  const { container } = render(jsx);
  const script = container.querySelector('script[type="application/ld+json"]');
  const parsed = JSON.parse(script?.textContent ?? '{}') as { '@graph'?: { '@type': string }[]; '@type'?: string };
  // eslint-disable-next-line no-console
  console.log('GRAPH', JSON.stringify({ top: parsed['@type'], types: parsed['@graph']?.map((n) => n['@type']) }));
});

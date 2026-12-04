import { createElement as mockCreateElement } from 'react';
import { render, screen } from '@testing-library/react';
import { LocationBarbers } from '../LocationBarbers';
import { getBarbersForLocation } from '@/lib/api/location-staff';
import { empty, ok } from '@/lib/api/loadable';
import type { Barber } from '@/lib/api/staff';

// T-4836a: регіон майстрів на сторінці студії. Запит іде з її `locationId`,
// кожен рядок веде на сторінку майстра, без фото лишаються ініціали, а
// порожній список не малює заголовка.

jest.mock('@/lib/api/location-staff', () => ({ getBarbersForLocation: jest.fn() }));

jest.mock(
  '@fade/ui',
  () => ({
    Card: ({ children, className }: { children: React.ReactNode; className?: string }) =>
      mockCreateElement('div', { className }, children),
  }),
  { virtual: true }
);
jest.mock('@/routing', () => ({
  __esModule: true,
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) =>
    mockCreateElement('img', { alt: String(props.alt), src: String(props.src) }),
}));

const mockedLoad = getBarbersForLocation as jest.MockedFunction<typeof getBarbersForLocation>;

const barber = (id: string, name: string, photoUrl: string | null = null): Barber => ({
  id,
  userId: `user-${id}`,
  slug: id,
  name,
  role: 'барбер',
  active: true,
  photoUrl,
});

const paint = async (
  locationId = 'loc-kyiv',
  barbers: Barber[] = [],
  studioCode?: string
) => {
  mockedLoad.mockResolvedValue(barbers.length === 0 ? empty() : ok(barbers));
  return render(await LocationBarbers({ locationId, studioCode }));
};

describe('Майстри студії (T-4836a)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('питає саме цю студію й веде кожного майстра на його сторінку', async () => {
    const { container } = await paint('loc-lviv', [barber('ivan', 'Іван', 'https://x/1.jpg')]);

    expect(mockedLoad).toHaveBeenCalledWith('loc-lviv');
    expect([...container.querySelectorAll('a')].map((link) => link.getAttribute('href'))).toEqual([
      '/barbers/ivan',
    ]);
    expect(screen.getByText('Майстри')).toBeTruthy();
  });

  it('веде з регіону майстрів у відфільтрований довідник студії', async () => {
    const { container } = await paint('loc-lviv', [barber('ivan', 'Іван')], 'LVI-01');

    expect([...container.querySelectorAll('a')].map((link) => link.getAttribute('href'))).toEqual([
      '/barbers?studio=LVI-01',
      '/barbers/ivan',
    ]);
  });

  it('без фото показує ініціали, а не зламане зображення', async () => {
    const { container } = await paint('loc-kyiv', [
      barber('olena', 'Олена', 'https://x/2.jpg'),
      barber('petro', 'Петро'),
    ]);

    const images = [...container.querySelectorAll('img')];
    expect(images.map((image) => image.getAttribute('src'))).toEqual(['https://x/2.jpg']);
    expect(screen.getByRole('img', { name: 'Портрет Петро' })).toBeTruthy();
  });

  it('порожній список не малює ні заголовка, ні списку', async () => {
    const { container } = await paint();

    expect(container.textContent).toBe('');
    expect(container.querySelector('section')).toBeNull();
  });
});

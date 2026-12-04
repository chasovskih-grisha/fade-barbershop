import { createElement as mockCreateElement } from 'react';
import { render, screen } from '@testing-library/react';
import { LocationBarbers } from '../LocationBarbers';
import { getBarbersForLocation } from '@/lib/api/location-staff';

jest.mock('@/routing', () => ({
  __esModule: true,
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) =>
    mockCreateElement('a', { href, ...rest }, children),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) =>
    mockCreateElement('img', { alt: String(props.alt), src: String(props.src) }),
}));

jest.mock('@fade/ui', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const box = (tag: string) =>
    function Box(props: Record<string, unknown>) {
      return React.createElement(tag, props, props.children as React.ReactNode);
    };
  return { Card: box('div'), cn: (...values: unknown[]) => values.filter(Boolean).join(' ') };
}, { virtual: true });

jest.mock('@/lib/api/location-staff', () => ({ getBarbersForLocation: jest.fn() }));

const getBarbersForLocationMock = getBarbersForLocation as jest.MockedFunction<typeof getBarbersForLocation>;

const repeatedLabels = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('[aria-label]'))
    .filter((element) => {
      const visible = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
      const label = (element.getAttribute('aria-label') ?? '').trim();
      return visible.length > 0 && visible.includes(label);
    })
    .map((element) => element.getAttribute('aria-label'));

describe('LocationBarbers names — no repeated labels', () => {
  it('barber link is named by its visible name, not a duplicate aria-label', async () => {
    getBarbersForLocationMock.mockResolvedValue({
      state: 'ok',
      data: [
        {
          id: 'b1',
          userId: 'u1',
          name: 'Іван',
          slug: 'ivan',
          role: 'barber',
          active: true,
          photoUrl: null,
        },
      ],
    });
    const { container } = render(await LocationBarbers({ locationId: 'loc-1' }));
    expect(repeatedLabels(container)).toEqual([]);
    const link = container.querySelector('a[href="/barbers/ivan"]');
    expect(link).toBeTruthy();
    expect((link?.textContent ?? '').replace(/\s+/g, ' ').trim()).toContain('Іван');
  });
});

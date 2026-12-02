import { createElement as mockCreateElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { LocationFinder } from '../LocationFinder';
import { studio } from '../__fixtures__/location-finder.fixtures';

// T-4822a: «Біля мене» — порядок із координат і дозволу браузера, а не
// обіцянка «поруч». Без дозволу лишається список по містах.

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) =>
    mockCreateElement('a', { href, ...rest }, children),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) =>
    mockCreateElement('img', { alt: String(props.alt), src: String(props.src) }),
}));

jest.mock(
  '@fade/ui',
  () => {
    const React = jest.requireActual<typeof import('react')>('react');
    const box = (tag: string) =>
      function Box(props: Record<string, unknown>) {
        return React.createElement(tag, props, props.children as React.ReactNode);
      };
    return {
      Card: box('div'),
      Button: ({ children, ...rest }: Record<string, unknown>) =>
        React.createElement('button', rest, children as React.ReactNode),
      TextField: ({ label, ...rest }: Record<string, unknown>) =>
        React.createElement('label', null, label as string, React.createElement('input', rest)),
      cn: (...values: unknown[]) => values.filter(Boolean).join(' '),
    };
  },
  { virtual: true }
);

describe('LocationFinder — «Біля мене» (T-4822a)', () => {
  const kyiv = { lat: 50.4501, lng: 30.5234 };
  const kyivStudio = studio({
    id: 'k2',
    code: 'KYI-01',
    name: 'Fade Київ',
    address: 'вул. Хрещатик, 1',
    ...kyiv,
  });
  const lvivStudio = studio({
    id: 'l1',
    code: 'LVI-01',
    name: 'Fade Львів',
    address: 'вул. Тестова, 2',
    lat: 49.8397,
    lng: 24.0297,
  });

  it('orders the studios by distance and labels the distance', () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (ok: (position: unknown) => void) =>
          ok({ coords: { latitude: kyiv.lat, longitude: kyiv.lng } }),
      },
    });

    render(<LocationFinder locations={[lvivStudio, kyivStudio]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Біля мене' }));

    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings).toEqual(['Fade Київ', 'Fade Львів']);
    expect(screen.getByText(/468 км від вас/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Показати за містами' })).toBeTruthy();
  });

  it('explains a refused permission instead of inventing a distance', () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_ok: unknown, fail: (error: unknown) => void) => fail({}),
      },
    });

    render(<LocationFinder locations={[kyivStudio]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Біля мене' }));

    expect(screen.getByText(/Доступ до геолокації закрито/)).toBeTruthy();
    expect(screen.queryByText(/від вас/)).toBeNull();
  });
});

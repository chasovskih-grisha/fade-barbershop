import { fireEvent, render, screen } from '@testing-library/react';
import { NearestStudioControl } from '../NearestStudioControl';
import { studio } from '../__fixtures__/location-finder.fixtures';

// T-4827: «Найближча» питає геолокацію лише на натискання; відмова лишає
// порядок по містах і каже, що його не змінено.

jest.mock(
  '@fade/ui',
  () => {
    const React = jest.requireActual<typeof import('react')>('react');
    return {
      Button: ({ children, ...rest }: Record<string, unknown>) =>
        React.createElement('button', rest, children as React.ReactNode),
    };
  },
  { virtual: true }
);

const kyivStudio = studio({
  id: 'k2',
  code: 'KYI-01',
  name: 'Fade Київ',
  lat: 50.4501,
  lng: 30.5234,
});
const lvivStudio = studio({
  id: 'l1',
  code: 'LVI-01',
  name: 'Fade Львів',
  lat: 49.8397,
  lng: 24.0297,
});

function geolocation(value: unknown) {
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value });
}

describe('NearestStudioControl — «Найближча» (T-4827)', () => {
  it('does not ask for a position on the first render', () => {
    const getCurrentPosition = jest.fn();
    geolocation({ getCurrentPosition });

    render(<NearestStudioControl locations={[kyivStudio, lvivStudio]} onNearest={jest.fn()} />);

    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it('pins the nearest studio and keeps the others in the directory', () => {
    const onNearest = jest.fn();
    geolocation({
      getCurrentPosition: (ok: (position: unknown) => void) =>
        ok({ coords: { latitude: 50.45, longitude: 30.52 } }),
    });

    render(<NearestStudioControl locations={[lvivStudio, kyivStudio]} onNearest={onNearest} />);
    fireEvent.click(screen.getByRole('button', { name: 'Найближча' }));

    expect(onNearest).toHaveBeenCalledWith('KYI-01');
    expect(screen.getByText(/Найближча студія: Fade Київ/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Показати всі студії' })).toBeTruthy();
  });

  it('keeps the city order when permission is refused', () => {
    const onNearest = jest.fn();
    geolocation({
      getCurrentPosition: (_ok: unknown, fail: (error: unknown) => void) => fail({ code: 1 }),
    });

    render(<NearestStudioControl locations={[kyivStudio]} onNearest={onNearest} />);
    fireEvent.click(screen.getByRole('button', { name: 'Найближча' }));

    expect(onNearest).not.toHaveBeenCalled();
    expect(screen.getByText(/Порядок студій не змінено/)).toBeTruthy();
  });
});

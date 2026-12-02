import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import LocationScreen from './page';
import * as locationsApi from '../../../../lib/api/locations';
import type { LocationDto } from '../../../../lib/api/locations';
import { barberHref } from '../../../../lib/routes';
import * as barbersApi from '../../../../lib/api/barbers';

// T-4836b: екран студії справді рендерить секцію майстрів, а рядок веде в
// профіль людини — це той самий двосторонній перехід, що вже є на сайті.

const locationFixture = (overrides: Partial<LocationDto> = {}): LocationDto => ({
  id: 'loc-1',
  code: 'clt-01',
  name: 'FADE Central',
  address: 'Тепла, 5',
  addressParts: null,
  lat: 50.44,
  lng: 30.49,
  phone: null,
  email: null,
  active: true,
  hours: [],
  chairs: [],
  channels: [],
  photos: [],
  logo: null,
  ...overrides,
});

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  useLocalSearchParams: () => ({ code: 'clt-01' }),
}));

jest.mock('../../../../lib/api/locations');
jest.mock('../../../../lib/api/barbers', () => {
  const actual = jest.requireActual('../../../../lib/api/barbers');
  return { ...actual, fetchBarbers: jest.fn() };
});

describe('LocationScreen barbers (T-4836b)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('opens the barber profile from the studio screen', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);
    jest.spyOn(barbersApi, 'fetchBarbers').mockResolvedValueOnce([
      { id: 'alex', name: 'Олександр' },
    ]);

    render(<LocationScreen />);

    await waitFor(() => expect(screen.getByTestId('location-barber-alex')).toBeTruthy());
    fireEvent.press(screen.getByTestId('location-barber-alex'));

    expect(mockPush).toHaveBeenCalledWith(barberHref('alex'));
  });

  it('keeps the studio screen usable when the studio has no barbers', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);
    jest.spyOn(barbersApi, 'fetchBarbers').mockResolvedValueOnce([]);

    render(<LocationScreen />);

    await waitFor(() => expect(screen.getByTestId('studio-name')).toBeTruthy());
    expect(screen.queryByText('Майстри')).toBeNull();
    expect(screen.getByText('Записатися')).toBeTruthy();
  });
});

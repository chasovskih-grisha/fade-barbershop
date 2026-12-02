import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import BarbersDirectoryScreen from './page';
import * as locationsApi from '../../../lib/api/locations';
import type { LocationDto } from '../../../lib/api/locations';
import * as barbersApi from '../../../lib/api/barbers';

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

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('../../../lib/api/locations');
jest.mock('../../../lib/api/barbers', () => {
  const actual = jest.requireActual('../../../lib/api/barbers');
  return { ...actual, fetchBarbers: jest.fn() };
});

describe('the app directory studio filter (T-4852b)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('narrows to one studio and restores the network', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([
      locationFixture({ id: 'loc-kyiv', code: 'KYI-01', name: 'Fade Kyiv' }),
      locationFixture({ id: 'loc-lviv', code: 'LVI-01', name: 'Fade Lviv' }),
    ]);
    jest
      .spyOn(barbersApi, 'fetchBarbers')
      .mockResolvedValueOnce([{ id: 'taras', name: 'Тарас' }])
      .mockResolvedValueOnce([{ id: 'ivan', name: 'Іван' }]);

    render(<BarbersDirectoryScreen />);

    await waitFor(() => expect(screen.getByTestId('barber-card-taras')).toBeTruthy());
    fireEvent.press(screen.getByTestId('studio-filter-LVI-01'));

    await waitFor(() => expect(screen.queryByTestId('barber-card-taras')).toBeNull());
    expect(screen.getByTestId('barber-card-ivan')).toBeTruthy();

    fireEvent.press(screen.getByTestId('studio-filter-all'));
    expect(screen.getByTestId('barber-card-taras')).toBeTruthy();
  });
});

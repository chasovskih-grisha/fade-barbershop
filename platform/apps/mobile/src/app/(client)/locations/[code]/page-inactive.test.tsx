import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import LocationScreen from './page';
import * as locationsApi from '../../../../lib/api/locations';
import type { LocationDto } from '../../../../lib/api/locations';

// T-4839b: прямий лінк на вимкнену студію показує пояснення й вихід, без
// контролу запису — навіть якщо головна вже такої картки не малює.

const locationFixture = (overrides: Partial<LocationDto> = {}): LocationDto => ({
  id: 'loc-lviv',
  code: 'LVI-01',
  name: 'FADE Lviv',
  address: 'Площа Ринок, 1',
  addressParts: null,
  lat: 49.84,
  lng: 24.03,
  phone: null,
  email: null,
  active: false,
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
  useLocalSearchParams: () => ({ code: 'LVI-01' }),
}));

jest.mock('../../../../lib/api/locations');
jest.mock('../../../../lib/api/catalog', () => {
  const actual = jest.requireActual('../../../../lib/api/catalog');
  return { ...actual, fetchLocationPrices: jest.fn(), fetchServices: jest.fn() };
});
jest.mock('../../../../components/LocationBarbers', () => ({ LocationBarbers: () => null }));

describe('LocationScreen inactive studio (T-4839b)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('explains that the studio takes no bookings and offers no book control', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);

    render(<LocationScreen />);

    await waitFor(() =>
      expect(screen.getByTestId('inactive-studio-title').props.children).toBe(
        'Ця локація тимчасово не приймає записів'
      )
    );
    expect(screen.getByTestId('studio-name').props.children).toBe('FADE Lviv');
    expect(screen.queryByText('Записатися')).toBeNull();
  });

  it('returns to the studio list from the inactive screen', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);

    render(<LocationScreen />);

    await waitFor(() => expect(screen.getByTestId('inactive-studio-back')).toBeTruthy());
    fireEvent.press(screen.getByTestId('inactive-studio-back'));

    expect(mockPush).toHaveBeenCalledWith('/');
  });
});

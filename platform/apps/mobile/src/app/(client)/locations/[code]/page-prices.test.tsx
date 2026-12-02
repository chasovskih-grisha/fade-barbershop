import React from 'react';
import { render, screen, waitFor } from '@testing-library/react-native';
import LocationScreen from './page';
import * as locationsApi from '../../../../lib/api/locations';
import * as catalogApi from '../../../../lib/api/catalog';
import type { LocationDto } from '../../../../lib/api/locations';

// T-4837b: екран студії справді показує ціни цієї студії, а порожній каталог
// не прибирає решту екрана.

const locationFixture = (overrides: Partial<LocationDto> = {}): LocationDto => ({
  id: 'loc-lviv',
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
jest.mock('../../../../lib/api/catalog', () => {
  const actual = jest.requireActual('../../../../lib/api/catalog');
  return { ...actual, fetchLocationPrices: jest.fn(), fetchServices: jest.fn() };
});
jest.mock('../../../../components/LocationBarbers', () => ({ LocationBarbers: () => null }));

describe('LocationScreen prices (T-4837b)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders the prices of this studio from the catalog source', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);
    jest.spyOn(catalogApi, 'fetchLocationPrices').mockResolvedValueOnce([
      { id: 'srv-1', name: 'Стрижка', duration: 30, price: 350 },
    ]);

    render(<LocationScreen />);

    await waitFor(() => expect(screen.getByTestId('location-price-srv-1')).toBeTruthy());
    expect(catalogApi.fetchLocationPrices).toHaveBeenCalledWith('loc-lviv');
    expect(screen.getByText('350 ₴')).toBeTruthy();
  });

  it('keeps the studio screen usable when the studio has no prices', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);
    jest.spyOn(catalogApi, 'fetchLocationPrices').mockResolvedValueOnce([]);

    render(<LocationScreen />);

    await waitFor(() => expect(screen.getByTestId('studio-name')).toBeTruthy());
    expect(screen.queryByText('Послуги та ціни')).toBeNull();
    expect(screen.getByText('Записатися')).toBeTruthy();
  });
});

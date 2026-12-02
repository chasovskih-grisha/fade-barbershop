import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import BarbersDirectoryScreen from './page';
import * as locationsApi from '../../../lib/api/locations';
import type { LocationDto } from '../../../lib/api/locations';
import * as barbersApi from '../../../lib/api/barbers';
import { barberHref, locationHref } from '../../../lib/routes';

// T-4852b: назва студії на картці майстра веде на сторінку цієї студії, а не
// в профіль людини — довідник більше не віддає цей перехід лише профілю.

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
}));

jest.mock('../../../lib/api/locations');
jest.mock('../../../lib/api/barbers', () => {
  const actual = jest.requireActual('../../../lib/api/barbers');
  return { ...actual, fetchBarbers: jest.fn(), fetchBarberById: jest.fn() };
});

describe('BarbersDirectoryScreen studio link', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('opens the studio from the studio name on a barber card', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);
    jest.spyOn(barbersApi, 'fetchBarbers').mockResolvedValueOnce([
      { id: 'alex', name: 'Олександр', locationName: 'FADE Central' },
    ]);

    render(<BarbersDirectoryScreen />);

    await waitFor(() => expect(screen.getByTestId('barber-card-alex')).toBeTruthy());
    fireEvent.press(screen.getByTestId('barber-studio-clt-01'));

    expect(mockPush).toHaveBeenCalledWith(locationHref('clt-01'));
    expect(mockPush).not.toHaveBeenCalledWith(barberHref('alex'));
  });
});

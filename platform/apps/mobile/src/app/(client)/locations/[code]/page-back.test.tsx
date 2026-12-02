import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import LocationScreen from './page';
import * as locationsApi from '../../../../lib/api/locations';
import type { LocationDto } from '../../../../lib/api/locations';

const locationFixture = (overrides: Partial<LocationDto> = {}): LocationDto => ({
  id: '1',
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
const mockParams = jest.fn(() => ({ code: 'clt-01', from: 'barbers' }));

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useLocalSearchParams: () => mockParams(),
}));

jest.mock('../../../../components/LocationBarbers', () => ({ LocationBarbers: () => null }));
jest.mock('../../../../lib/api/locations');

describe('LocationScreen back to the directory (T-4836b)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockParams.mockReturnValue({ code: 'clt-01', from: 'barbers' });
  });

  it('returns to the filtered directory when the studio was opened from a barber card', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);

    render(<LocationScreen />);

    await waitFor(() => expect(screen.getByTestId('studio-back')).toBeTruthy());
    expect(screen.getByTestId('studio-back').props.accessibilityLabel).toBe(
      'Назад до майстрів студії FADE Central'
    );
    fireEvent.press(screen.getByTestId('studio-back'));

    expect(mockPush).toHaveBeenCalledWith('/(client)/barbers?studio=clt-01');
  });
});

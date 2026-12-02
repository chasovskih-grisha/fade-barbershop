import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import LocationScreen from './page';
import * as locationsApi from '../../../../lib/api/locations';
import type { LocationDto } from '../../../../lib/api/locations';

// T-4844: шкаралупа екрана студії називає місто, коли воно є в payload, і
// повертає на список студій — без вигаданого міста й без глухого кута.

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
const mockUseLocalSearchParams = jest.fn(() => ({ code: 'clt-01' }));

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  useLocalSearchParams: () => mockUseLocalSearchParams(),
}));

jest.mock('../../../../lib/api/locations');

describe('LocationScreen facts (T-4844)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseLocalSearchParams.mockReturnValue({ code: 'clt-01' });
  });

  it('names the city when the location payload carries one', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([
      locationFixture({
        addressParts: { street: 'Тепла', building: '5', city: 'Київ' },
      }),
    ]);

    render(<LocationScreen />);

    await waitFor(() =>
      expect(screen.getByTestId('studio-city').props.children).toBe('Київ')
    );
  });

  it('renders no city line when the payload has no address parts', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);

    render(<LocationScreen />);

    await waitFor(() => expect(screen.getByTestId('studio-name')).toBeTruthy());
    expect(screen.queryByTestId('studio-city')).toBeNull();
  });

  it('returns to the studio list from the back control', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);

    render(<LocationScreen />);

    await waitFor(() => expect(screen.getByTestId('studio-name')).toBeTruthy());
    fireEvent.press(screen.getByText('← Назад до списку'));

    expect(mockPush).toHaveBeenCalledWith('/');
  });
});

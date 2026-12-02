// T-4848b: керування екрана студії називає студію, коли дій на екрані більше ніж одна.
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react-native';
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

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useLocalSearchParams: () => ({ code: 'clt-01' }),
}));

jest.mock('../../../../lib/api/locations');

describe('LocationScreen control names (T-4848b)', () => {
  it('називає студію в назвах «назад», «записатися» і «поділитися»', async () => {
    jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);

    render(<LocationScreen />);

    await waitFor(() => {
      expect(screen.getByTestId('studio-back').props.accessibilityLabel).toBe(
        'Назад до списку студій, FADE Central'
      );
      expect(screen.getByTestId('studio-book').props.accessibilityLabel).toBe(
        'Записатися до студії FADE Central'
      );
      expect(screen.getByTestId('share-location').props.accessibilityLabel).toBe(
        'Поділитися студією FADE Central'
      );
    });
  });
});

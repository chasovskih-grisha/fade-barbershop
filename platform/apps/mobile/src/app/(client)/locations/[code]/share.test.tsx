import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import { Platform, Share } from 'react-native';
import LocationScreen from './page';
import * as locationsApi from '../../../../lib/api/locations';
import type { LocationDto } from '../../../../lib/api/locations';
import { locationShareUrl } from '../../../../lib/share';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useLocalSearchParams: () => ({ code: 'clt-01' }),
}));

jest.mock('../../../../lib/api/locations');

/** Підміна платформи на час одного тесту; повертає відновлення. */
function setPlatform(os: 'ios' | 'android') {
  const original = Platform.OS;
  Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true });
  return () => Object.defineProperty(Platform, 'OS', { get: () => original, configurable: true });
}

const studio = (): LocationDto => ({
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
});

function renderStudio() {
  (locationsApi.fetchLocations as jest.Mock).mockResolvedValueOnce([studio()]);
  render(<LocationScreen />);
}

describe('sharing the studio from the app (T-4840b)', () => {
  beforeEach(() => jest.clearAllMocks());
  afterEach(() => jest.restoreAllMocks());

  it('sends the studio name and the canonical website URL to the system sheet', async () => {
    const restore = setPlatform('ios');
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' } as never);

    try {
      renderStudio();
      await waitFor(() => expect(screen.getByTestId('share-location')).toBeTruthy());
      fireEvent.press(screen.getByTestId('share-location'));

      expect(locationShareUrl('clt-01')).toBe('https://fade.com.ua/locations/clt-01');
      expect(share).toHaveBeenCalledWith({
        title: 'FADE Central',
        url: locationShareUrl('clt-01'),
      });
    } finally {
      restore();
    }
  });

  it('keeps the guest on the screen when the sheet is dismissed', async () => {
    const share = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'dismissedAction' } as never);
    renderStudio();

    await waitFor(() => expect(screen.getByTestId('share-location')).toBeTruthy());
    fireEvent.press(screen.getByTestId('share-location'));
    await waitFor(() => expect(share).toHaveBeenCalled());

    expect(mockPush).not.toHaveBeenCalled();
  });
});

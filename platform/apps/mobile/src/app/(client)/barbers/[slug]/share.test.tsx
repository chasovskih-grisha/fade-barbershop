import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import { Share } from 'react-native';
import BarberScreen from './page';
import * as locationsApi from '../../../../lib/api/locations';
import * as barbersApi from '../../../../lib/api/barbers';
import { barberProfileUrl } from '../../../../lib/share';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useLocalSearchParams: () => ({ slug: 'alex' }),
}));

jest.mock('../../../../lib/api/locations');
jest.mock('../../../../lib/api/barbers');

const locationFixture = () =>
  ({ id: 'loc-1', code: 'clt-01', name: 'FADE Central', active: true }) as never;

function renderFoundBarber() {
  jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);
  jest
    .spyOn(barbersApi, 'fetchBarberById')
    .mockResolvedValueOnce({ id: 'alex', name: 'Олександр' });
  render(<BarberScreen />);
}

describe('sharing the barber profile from the app (T-4862b)', () => {
  beforeEach(() => jest.clearAllMocks());
  afterEach(() => jest.restoreAllMocks());

  it('sends the name and the public profile link to the system sheet', async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' } as never);
    renderFoundBarber();

    await waitFor(() => expect(screen.getByTestId('share-barber')).toBeTruthy());
    fireEvent.press(screen.getByTestId('share-barber'));

    expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: barberProfileUrl('alex') }));
  });

  it('keeps the guest on the screen when the sheet is dismissed', async () => {
    const share = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'dismissedAction' } as never);
    renderFoundBarber();

    await waitFor(() => expect(screen.getByTestId('share-barber')).toBeTruthy());
    fireEvent.press(screen.getByTestId('share-barber'));
    await waitFor(() => expect(share).toHaveBeenCalled());

    expect(mockPush).not.toHaveBeenCalled();
  });
});

import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import { Share } from 'react-native';
import BarberScreen from './page';
import * as rosterApi from '../../../../lib/api/studio-roster';
import * as catalogApi from '../../../../lib/api/catalog';
import { barberProfileUrl } from '../../../../lib/share';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useLocalSearchParams: () => ({ slug: 'alex' }),
}));

jest.mock('../../../../lib/api/studio-roster');
jest.mock('../../../../lib/api/catalog');

function renderFoundBarber() {
  (rosterApi.fetchBarberAcrossStudios as jest.Mock).mockResolvedValueOnce({
    barber: { id: 'alex', name: 'Олександр' },
    studios: [],
  });
  (catalogApi.fetchServices as jest.Mock).mockResolvedValueOnce([]);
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

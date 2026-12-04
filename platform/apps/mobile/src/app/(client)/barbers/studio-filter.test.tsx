import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import BarbersDirectoryScreen from './page';
import * as rosterApi from '../../../lib/api/studio-roster';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useLocalSearchParams: () => ({}),
}));

jest.mock('../../../lib/api/studio-roster', () => {
  const actual = jest.requireActual('../../../lib/api/studio-roster');
  return { ...actual, fetchBarbersByStudio: jest.fn() };
});

describe('the app directory studio filter (T-4852b)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('narrows to one studio and restores the network', async () => {
    jest.spyOn(rosterApi, 'fetchBarbersByStudio').mockResolvedValueOnce([
      { code: 'KYI-01', name: 'Fade Kyiv', city: null, barbers: [{ id: 'taras', name: 'Тарас' }] },
      { code: 'LVI-01', name: 'Fade Lviv', city: null, barbers: [{ id: 'ivan', name: 'Іван' }] },
    ]);

    render(<BarbersDirectoryScreen />);

    await waitFor(() => expect(screen.getByTestId('barber-card-taras')).toBeTruthy());
    fireEvent.press(screen.getByTestId('studio-filter-LVI-01'));

    await waitFor(() => expect(screen.queryByTestId('barber-card-taras')).toBeNull());
    expect(screen.getByTestId('barber-card-ivan')).toBeTruthy();

    fireEvent.press(screen.getByTestId('studio-filter-all'));
    expect(screen.getByTestId('barber-card-taras')).toBeTruthy();
  });
});

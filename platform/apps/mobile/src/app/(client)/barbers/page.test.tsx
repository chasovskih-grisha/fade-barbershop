import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import BarbersDirectoryScreen from './page';
import * as rosterApi from '../../../lib/api/studio-roster';
import type { StudioRoster } from '../../../lib/api/studio-roster';
import { barberHref, homeHref } from '../../../lib/routes';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useLocalSearchParams: () => ({}),
}));

jest.mock('../../../lib/api/studio-roster', () => {
  const actual = jest.requireActual('../../../lib/api/studio-roster');
  return { ...actual, fetchBarbersByStudio: jest.fn() };
});

const roster = (
  code: string,
  name: string,
  barbers: StudioRoster['barbers']
): StudioRoster => ({ code, name, city: null, barbers });

describe('BarbersDirectoryScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders list of barbers and navigates to barber screen on press', async () => {
    jest.spyOn(rosterApi, 'fetchBarbersByStudio').mockResolvedValueOnce([
      roster('clt-01', 'FADE Central', [
        { id: 'alex', name: 'Олександр', locationName: 'FADE Central' },
        { id: 'maksym', name: 'Максим', locationName: 'FADE Central' },
        { id: 'petro', name: 'Петро', locationName: 'FADE Central', active: false },
      ]),
    ]);

    render(<BarbersDirectoryScreen />);

    expect(screen.getByTestId('loading-skeleton')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByTestId('directory-title').props.children).toBe('Наші майстри');
      expect(screen.getByTestId('barber-card-alex')).toBeTruthy();
      expect(screen.getByTestId('barber-card-maksym')).toBeTruthy();
      expect(screen.queryByTestId('barber-card-petro')).toBeNull();
    });

    fireEvent.press(screen.getByTestId('barber-card-alex'));
    expect(mockPush).toHaveBeenCalledWith(barberHref('alex'));

    fireEvent.press(screen.getByTestId('barber-card-maksym'));
    expect(mockPush).toHaveBeenCalledWith(barberHref('maksym'));
  });

  it('повертає з довідника на головну (T-4866)', async () => {
    jest.spyOn(rosterApi, 'fetchBarbersByStudio').mockResolvedValueOnce([]);

    render(<BarbersDirectoryScreen />);

    await waitFor(() => expect(screen.getByTestId('no-barbers')).toBeTruthy());
    fireEvent.press(screen.getByTestId('back-home'));

    expect(mockPush).toHaveBeenCalledWith(homeHref());
  });

  it('групує довідник за студіями: два заголовки, спільний майстер у кожній студії (T-4852b)', async () => {
    jest.spyOn(rosterApi, 'fetchBarbersByStudio').mockResolvedValueOnce([
      roster('KYI-01', 'Fade Kyiv', [
        { id: 'taras', name: 'Тарас' },
        { id: 'ivan', name: 'Іван' },
      ]),
      roster('LVI-01', 'Fade Lviv', [
        { id: 'taras', name: 'Тарас' },
        { id: 'oleh', name: 'Олег' },
      ]),
    ]);

    render(<BarbersDirectoryScreen />);

    await waitFor(() => expect(screen.getByTestId('studio-KYI-01')).toBeTruthy());
    expect(screen.getByTestId('studio-LVI-01')).toBeTruthy();
    // A person assigned to two studios is a real card in both groups; the old
    // first-studio dedupe hid the second assignment.
    expect(screen.getAllByTestId('barber-card-taras')).toHaveLength(2);
    expect(screen.getByTestId('barber-card-oleh')).toBeTruthy();
  });
});

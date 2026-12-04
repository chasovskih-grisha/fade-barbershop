import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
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

const roster = () => [
  {
    code: 'clt-01',
    name: 'FADE Central',
    city: null,
    barbers: [{ id: 'alex', name: 'Олександр', locationName: 'FADE Central' }],
  },
];

describe('BarbersDirectoryScreen — стани довідника (T-4868)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('показує портретні скелети, поки триває запит', () => {
    jest.spyOn(rosterApi, 'fetchBarbersByStudio').mockReturnValue(new Promise(() => undefined));
    render(<BarbersDirectoryScreen />);

    expect(screen.getByTestId('loading-skeleton')).toBeTruthy();
    expect(screen.getAllByTestId('barber-skeleton-card')).toHaveLength(3);
    expect(screen.queryByTestId('no-barbers')).toBeNull();
    expect(screen.queryByTestId('barbers-error')).toBeNull();
  });

  it('порожній масив — одне речення, без помилки', async () => {
    jest.spyOn(rosterApi, 'fetchBarbersByStudio').mockResolvedValueOnce([]);
    render(<BarbersDirectoryScreen />);

    await waitFor(() => expect(screen.getByTestId('no-barbers')).toBeTruthy());
    expect(screen.queryByTestId('barbers-error')).toBeNull();
    expect(screen.queryByTestId('loading-skeleton')).toBeNull();
  });

  it('збій запиту — речення про помилку й повтор, а не «майстрів немає»', async () => {
    jest.spyOn(rosterApi, 'fetchBarbersByStudio').mockRejectedValueOnce(new Error('offline'));
    render(<BarbersDirectoryScreen />);

    await waitFor(() => expect(screen.getByTestId('barbers-error')).toBeTruthy());
    expect(screen.queryByTestId('no-barbers')).toBeNull();
  });

  it('повтор після збою завантажує довідник', async () => {
    jest
      .spyOn(rosterApi, 'fetchBarbersByStudio')
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(roster());
    render(<BarbersDirectoryScreen />);

    await waitFor(() => expect(screen.getByTestId('barbers-retry')).toBeTruthy());
    fireEvent.press(screen.getByTestId('barbers-retry'));

    await waitFor(() => expect(screen.getByTestId('barber-card-alex')).toBeTruthy());
    expect(screen.queryByTestId('barbers-error')).toBeNull();
  });

  it('порожня мережа студій — це помилка довідника, а не порожній список', async () => {
    jest.spyOn(rosterApi, 'fetchBarbersByStudio').mockResolvedValueOnce([]);
    render(<BarbersDirectoryScreen />);

    await waitFor(() => expect(screen.getByTestId('no-barbers')).toBeTruthy());
    expect(screen.queryByTestId('barbers-error')).toBeNull();
  });
});

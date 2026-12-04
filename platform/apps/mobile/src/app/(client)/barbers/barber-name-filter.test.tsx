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

const roster = () =>
  jest.spyOn(rosterApi, 'fetchBarbersByStudio').mockResolvedValueOnce([
    {
      code: 'clt-01',
      name: 'FADE Central',
      city: null,
      barbers: [
        { id: 'alex', name: 'Олександр', locationName: 'FADE Central' },
        { id: 'maksym', name: 'Максим', locationName: 'FADE Central' },
      ],
    },
  ]);

describe('BarbersDirectoryScreen name field (T-4857b)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('звужує картки до збігу за імʼям', async () => {
    roster();
    render(<BarbersDirectoryScreen />);
    await waitFor(() => expect(screen.getByTestId('barber-card-alex')).toBeTruthy());

    fireEvent.changeText(screen.getByTestId('barber-name-field'), 'макс');

    expect(screen.getByTestId('barber-card-maksym')).toBeTruthy();
    expect(screen.queryByTestId('barber-card-alex')).toBeNull();
  });

  it('промах — одне речення, а не порожній екран «майстрів немає»', async () => {
    roster();
    render(<BarbersDirectoryScreen />);
    await waitFor(() => expect(screen.getByTestId('barber-card-alex')).toBeTruthy());

    fireEvent.changeText(screen.getByTestId('barber-name-field'), 'Захар');

    expect(screen.getByTestId('no-barber-match')).toBeTruthy();
    expect(screen.queryByTestId('no-barbers')).toBeNull();
    expect(screen.queryByTestId('barber-card-alex')).toBeNull();
  });

  it('очищене поле повертає весь список', async () => {
    roster();
    render(<BarbersDirectoryScreen />);
    await waitFor(() => expect(screen.getByTestId('barber-card-alex')).toBeTruthy());
    const field = screen.getByTestId('barber-name-field');

    fireEvent.changeText(field, 'Захар');
    expect(screen.getByTestId('no-barber-match')).toBeTruthy();

    fireEvent.changeText(field, '  ');

    expect(screen.getByTestId('barber-card-alex')).toBeTruthy();
    expect(screen.getByTestId('barber-card-maksym')).toBeTruthy();
    expect(screen.queryByTestId('no-barber-match')).toBeNull();
  });
});

import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import BarbersDirectoryScreen from './page';
import * as locationsApi from '../../../lib/api/locations';
import * as barbersApi from '../../../lib/api/barbers';
import type { LocationDto } from '../../../lib/api/locations';

// T-4857b: поле звужує картки майстрів. Промах — речення, а не «майстрів немає»,
// і очищене поле повертає весь список. Тест рендерить справжній екран.

const locationFixture = (): LocationDto => ({
  id: 'loc-1',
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

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('../../../lib/api/locations');
jest.mock('../../../lib/api/barbers', () => {
  const actual = jest.requireActual('../../../lib/api/barbers');
  return { ...actual, fetchBarbers: jest.fn(), fetchBarberById: jest.fn() };
});

const roster = () => {
  jest.spyOn(locationsApi, 'fetchLocations').mockResolvedValueOnce([locationFixture()]);
  jest.spyOn(barbersApi, 'fetchBarbers').mockResolvedValueOnce([
    { id: 'alex', name: 'Олександр', locationName: 'FADE Central' },
    { id: 'maksym', name: 'Максим', locationName: 'FADE Central' },
  ]);
};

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

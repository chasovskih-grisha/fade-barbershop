import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import BarbersDirectoryScreen from './page';
import * as rosterApi from '../../../lib/api/studio-roster';
import { barberHref, locationHref } from '../../../lib/routes';

// T-4852b: назва студії на картці майстра веде на сторінку цієї студії, а не
// в профіль людини — довідник більше не віддає цей перехід лише профілю.

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  useLocalSearchParams: () => ({}),
}));

jest.mock('../../../lib/api/studio-roster', () => {
  const actual = jest.requireActual('../../../lib/api/studio-roster');
  return { ...actual, fetchBarbersByStudio: jest.fn() };
});

describe('BarbersDirectoryScreen studio link', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('opens the studio from the studio name on a barber card', async () => {
    jest.spyOn(rosterApi, 'fetchBarbersByStudio').mockResolvedValueOnce([
      {
        code: 'clt-01',
        name: 'FADE Central',
        city: null,
        barbers: [{ id: 'alex', name: 'Олександр', locationName: 'FADE Central' }],
      },
    ]);

    render(<BarbersDirectoryScreen />);

    await waitFor(() => expect(screen.getByTestId('barber-card-alex')).toBeTruthy());
    fireEvent.press(screen.getByTestId('barber-studio-clt-01'));

    expect(mockPush).toHaveBeenCalledWith(locationHref('clt-01', 'barbers'));
    expect(mockPush).not.toHaveBeenCalledWith(barberHref('alex'));
  });
});

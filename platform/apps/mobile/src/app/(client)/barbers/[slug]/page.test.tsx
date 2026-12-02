import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import BarberScreen from './page';
import * as rosterApi from '../../../../lib/api/studio-roster';
import * as catalogApi from '../../../../lib/api/catalog';
import { barbersHref, bookingHref } from '../../../../lib/routes';

const mockPush = jest.fn();
const mockUseLocalSearchParams = jest.fn(() => ({ slug: 'alex' }));

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useLocalSearchParams: () => mockUseLocalSearchParams(),
}));

jest.mock('../../../../lib/api/studio-roster');
jest.mock('../../../../lib/api/catalog');

const studios = [{ code: 'clt-01', name: 'FADE Central', city: null, barbers: [] }];

const found = (barber: Record<string, unknown> = {}) => ({
  barber: { id: 'alex', name: 'Олександр', locationName: 'FADE Central', ...barber },
  studios,
});

const service = { id: 's1', name: 'Стрижка', price: 250, durationMinutes: 60, active: true };

describe('BarberScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseLocalSearchParams.mockReturnValue({ slug: 'alex' });
    (catalogApi.fetchServices as jest.Mock).mockResolvedValue([]);
  });

  it('renders barber name when found', async () => {
    (rosterApi.fetchBarberAcrossStudios as jest.Mock).mockResolvedValueOnce(found());

    render(<BarberScreen />);

    expect(screen.getByTestId('loading-skeleton')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByTestId('barber-name').props.children).toBe('Олександр');
      expect(screen.getByTestId('barber-location').props.children).toBe('FADE Central');
    });

    fireEvent.press(screen.getByTestId('back-button'));
    expect(mockPush).toHaveBeenCalledWith(barbersHref());
  });

  it('handles an unknown slug and offers the directory', async () => {
    mockUseLocalSearchParams.mockReturnValue({ slug: 'unknown' });
    (rosterApi.fetchBarberAcrossStudios as jest.Mock).mockResolvedValueOnce(null);

    render(<BarberScreen />);

    await waitFor(() => {
      expect(screen.getByText('Майстра не знайдено')).toBeTruthy();
      expect(screen.getByText('До каталогу майстрів')).toBeTruthy();
    });
  });

  it('offers a retry when the network fails instead of denying the person exists', async () => {
    (rosterApi.fetchBarberAcrossStudios as jest.Mock)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(found());

    render(<BarberScreen />);

    await waitFor(() => expect(screen.getByTestId('barber-error')).toBeTruthy());
    expect(screen.queryByText('Майстра не знайдено')).toBeNull();

    fireEvent.press(screen.getByTestId('barber-retry'));

    await waitFor(() => expect(screen.getByTestId('barber-name')).toBeTruthy());
    expect(rosterApi.fetchBarberAcrossStudios).toHaveBeenCalledTimes(2);
  });

  it('hands the barber id to the booking flow and does not render steps (T-4867)', async () => {
    (rosterApi.fetchBarberAcrossStudios as jest.Mock).mockResolvedValueOnce(found());

    render(<BarberScreen />);

    await waitFor(() => expect(screen.getByTestId('barber-name')).toBeTruthy());
    fireEvent.press(screen.getByLabelText('Записатися до Олександр'));

    expect(mockPush).toHaveBeenCalledWith(bookingHref('alex'));
    expect(screen.queryByTestId('booking-step')).toBeNull();
  });

  it('names the person in the share control (T-4870b)', async () => {
    (rosterApi.fetchBarberAcrossStudios as jest.Mock).mockResolvedValueOnce(found());

    render(<BarberScreen />);

    await waitFor(() => expect(screen.getByTestId('barber-name')).toBeTruthy());
    expect(screen.getByLabelText('Поділитися профілем Олександр')).toBeTruthy();
  });

  it('shows the facts and services the record actually has', async () => {
    (rosterApi.fetchBarberAcrossStudios as jest.Mock).mockResolvedValueOnce(
      found({ experience: '7 років', specialties: ['Fade', 'Борода'] })
    );
    (catalogApi.fetchServices as jest.Mock).mockResolvedValueOnce([service]);

    render(<BarberScreen />);

    await waitFor(() => expect(screen.getByTestId('barber-experience')).toBeTruthy());
    expect(screen.getByText('7 років')).toBeTruthy();
    expect(screen.getByText('Fade')).toBeTruthy();
    expect(screen.getByText('Стрижка')).toBeTruthy();
    expect(screen.getByText('250 ₴')).toBeTruthy();
  });

  it('explains an inactive barber and offers no book control (T-4865b)', async () => {
    (rosterApi.fetchBarberAcrossStudios as jest.Mock).mockResolvedValueOnce(
      found({ id: 'petro', name: 'Петро', active: false })
    );

    render(<BarberScreen />);

    await waitFor(() => expect(screen.getByTestId('barber-inactive')).toBeTruthy());
    expect(screen.getByText('Петро зараз не приймає записів')).toBeTruthy();
    expect(screen.queryByText('Записатися')).toBeNull();
    expect(screen.queryByTestId('barber-name')).toBeNull();

    fireEvent.press(screen.getByText('До каталогу майстрів'));
    expect(mockPush).toHaveBeenCalledWith(barbersHref());
  });
});

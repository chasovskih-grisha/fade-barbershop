import React from 'react';
import { act, render, screen, waitFor, fireEvent } from '@testing-library/react-native';
import { LocationBarbers } from './LocationBarbers';
import * as barbersApi from '../lib/api/barbers';

// T-4836b: секція майстрів на екрані студії показує людей, яких віддав
// locationId цієї студії, веде кожного в профіль і не лишає заголовка без
// людей — ні на порожньому списку, ні на збої.

jest.mock('../lib/api/barbers', () => {
  const actual = jest.requireActual('../lib/api/barbers');
  return { ...actual, fetchBarbers: jest.fn() };
});

describe('LocationBarbers (T-4836b)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('lists the studio barbers from the data source and opens a profile', async () => {
    jest.spyOn(barbersApi, 'fetchBarbers').mockResolvedValueOnce([
      { id: 'alex', name: 'Олександр' },
      { id: 'maksym', name: 'Максим' },
    ]);
    const onOpen = jest.fn();

    render(<LocationBarbers locationId="loc-1" onOpen={onOpen} />);

    await waitFor(() => expect(screen.getByTestId('location-barber-alex')).toBeTruthy());
    expect(barbersApi.fetchBarbers).toHaveBeenCalledWith('loc-1');
    expect(screen.getByText('Максим')).toBeTruthy();

    fireEvent.press(screen.getByTestId('location-barber-alex'));

    expect(onOpen).toHaveBeenCalledWith('alex');
  });

  it('leaves out a barber the studio no longer lists', async () => {
    jest.spyOn(barbersApi, 'fetchBarbers').mockResolvedValueOnce([
      { id: 'alex', name: 'Олександр' },
      { id: 'petro', name: 'Петро', active: false },
    ]);

    render(<LocationBarbers locationId="loc-1" onOpen={jest.fn()} />);

    await waitFor(() => expect(screen.getByTestId('location-barber-alex')).toBeTruthy());
    expect(screen.queryByTestId('location-barber-petro')).toBeNull();
  });

  it('omits the section when the studio has no barbers', async () => {
    jest.spyOn(barbersApi, 'fetchBarbers').mockResolvedValueOnce([]);

    render(<LocationBarbers locationId="loc-1" onOpen={jest.fn()} />);

    await waitFor(() => expect(barbersApi.fetchBarbers).toHaveBeenCalledTimes(1));
    await act(async () => {});

    expect(screen.queryByText('Майстри')).toBeNull();
    expect(screen.queryByTestId(/^location-barber-/)).toBeNull();
  });

  it('says the roster is unavailable and retries instead of looking empty', async () => {
    jest
      .spyOn(barbersApi, 'fetchBarbers')
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce([{ id: 'alex', name: 'Олександр' }]);

    render(<LocationBarbers locationId="loc-1" onOpen={jest.fn()} />);

    await waitFor(() => expect(screen.getByTestId('location-barbers-error')).toBeTruthy());
    expect(screen.queryByTestId('location-barber-alex')).toBeNull();

    fireEvent.press(screen.getByTestId('location-barbers-retry'));

    await waitFor(() => expect(screen.getByTestId('location-barber-alex')).toBeTruthy());
    expect(barbersApi.fetchBarbers).toHaveBeenCalledTimes(2);
  });
});

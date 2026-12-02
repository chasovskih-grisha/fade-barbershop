import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react-native';
import { LocationPrices } from './LocationPrices';
import * as catalogApi from '../lib/api/catalog';

// T-4837b: секція цін на екрані студії питає цю студію тим самим джерелом,
// що сайт, показує назву/тривалість/ціну і не лишає заголовка на порожньому
// або недоступному каталозі.

jest.mock('../lib/api/catalog', () => {
  const actual = jest.requireActual('../lib/api/catalog');
  return { ...actual, fetchLocationPrices: jest.fn() };
});

describe('LocationPrices (T-4837b)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('lists this studio’s services with duration and price', async () => {
    jest.spyOn(catalogApi, 'fetchLocationPrices').mockResolvedValueOnce([
      { id: 'srv-1', name: 'Стрижка', duration: 30, price: 350 },
      { id: 'srv-2', name: 'Борода', duration: 20, price: 200 },
    ]);

    render(<LocationPrices locationId="loc-lviv" />);

    await waitFor(() => expect(screen.getByTestId('location-price-srv-1')).toBeTruthy());
    expect(catalogApi.fetchLocationPrices).toHaveBeenCalledWith('loc-lviv');
    expect(screen.getByText('Стрижка')).toBeTruthy();
    expect(screen.getByText('350 ₴')).toBeTruthy();
    expect(screen.getByText('Борода')).toBeTruthy();
    expect(screen.getByText('200 ₴')).toBeTruthy();
    expect(screen.getByText('30 хв')).toBeTruthy();
    expect(screen.getByText('20 хв')).toBeTruthy();
  });

  it('says «ціна уточнюється» instead of inventing a zero', async () => {
    jest.spyOn(catalogApi, 'fetchLocationPrices').mockResolvedValueOnce([
      { id: 'srv-3', name: 'Дитяча стрижка', duration: 20, price: 0 },
    ]);

    render(<LocationPrices locationId="loc-lviv" />);

    await waitFor(() => expect(screen.getByText('Ціна уточнюється')).toBeTruthy());
    expect(screen.queryByText('0 ₴')).toBeNull();
  });

  it('omits the section when the studio has no prices', async () => {
    jest.spyOn(catalogApi, 'fetchLocationPrices').mockResolvedValueOnce([]);

    render(<LocationPrices locationId="loc-lviv" />);

    await waitFor(() => expect(catalogApi.fetchLocationPrices).toHaveBeenCalledTimes(1));
    await act(async () => {});

    expect(screen.queryByText('Послуги та ціни')).toBeNull();
    expect(screen.queryByTestId(/^location-price-/)).toBeNull();
  });

  it('omits the section when the catalog cannot be loaded', async () => {
    jest.spyOn(catalogApi, 'fetchLocationPrices').mockRejectedValueOnce(new Error('offline'));

    render(<LocationPrices locationId="loc-lviv" />);

    await waitFor(() => expect(catalogApi.fetchLocationPrices).toHaveBeenCalledTimes(1));
    await act(async () => {});

    expect(screen.queryByText('Послуги та ціни')).toBeNull();
  });
});

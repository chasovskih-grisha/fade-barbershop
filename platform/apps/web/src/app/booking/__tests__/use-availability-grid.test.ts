import { renderHook, waitFor } from '@testing-library/react';
import { useAvailabilityGrid } from '../useAvailabilityGrid';
import { listSlots } from '../bookingApi';
import type { DayOption } from '../dateStrip';
import type { AvailableSlotDto } from '../types';

jest.mock('../bookingApi', () => ({ listSlots: jest.fn() }));

const mockedListSlots = jest.mocked(listSlots);

const DAYS: DayOption[] = [
  { date: '2026-12-07', label: 'пн', isMondayFirst: 0 },
  { date: '2026-12-08', label: 'вт', isMondayFirst: 1 },
];

const LOCATION = { id: 'loc-1', name: 'Fade', address: 'Khreshchatyk 1' };
const SERVICE = { id: 'svc-1', name: 'Fade cut', duration: 30, price: 600 };

const slotFor = (date: string): AvailableSlotDto => ({
  start: '10:00',
  end: '10:15',
  barbers: [`br-${date}`],
});

function renderGrid(enabled = true) {
  return renderHook(() =>
    useAvailabilityGrid({
      location: LOCATION,
      service: SERVICE,
      barberId: '',
      days: DAYS,
      enabled,
    })
  );
}

describe('useAvailabilityGrid', () => {
  beforeEach(() => {
    mockedListSlots.mockReset();
    mockedListSlots.mockImplementation(({ date }) => Promise.resolve([slotFor(date)]));
  });

  it('завантажує слоти кожного дня і зводить їх у byDate', async () => {
    const { result } = renderGrid();

    await waitFor(() => expect(result.current.updatedAt).not.toBeNull());

    expect(mockedListSlots).toHaveBeenCalledTimes(2);
    expect(Object.keys(result.current.byDate)).toEqual(['2026-12-07', '2026-12-08']);
    expect(result.current.byDate['2026-12-08']).toEqual([slotFor('2026-12-08')]);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe('');
  });

  it('не вантажить нічого, поки крок неактивний', async () => {
    const { result } = renderGrid(false);

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(mockedListSlots).not.toHaveBeenCalled();
    expect(result.current.byDate).toEqual({});
  });

  it('тихе оновлення не стирає дані й оновлює updatedAt', async () => {
    const { result } = renderGrid();
    await waitFor(() => expect(result.current.updatedAt).not.toBeNull());
    const before = Object.keys(result.current.byDate);

    result.current.refresh();

    await waitFor(() => expect(mockedListSlots).toHaveBeenCalledTimes(4));
    expect(Object.keys(result.current.byDate)).toEqual(before);
    expect(result.current.error).toBe('');
  });

  it('оновлюється, коли вкладка знову отримує фокус', async () => {
    renderGrid();
    await waitFor(() => expect(mockedListSlots).toHaveBeenCalledTimes(2));

    window.dispatchEvent(new Event('focus'));

    await waitFor(() => expect(mockedListSlots).toHaveBeenCalledTimes(4));
  });

  it('помилка мережі дає повідомлення, а не порожню сітку без пояснення', async () => {
    mockedListSlots.mockRejectedValue(new Error('offline'));
    const { result } = renderGrid();

    await waitFor(() =>
      expect(result.current.error).toBe('Не вдалося оновити вільні вікна')
    );
    expect(result.current.byDate).toEqual({});
  });
});

import type { ComponentProps } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AvailabilityGrid, gridTimes } from '../steps/AvailabilityGrid';
import type { AvailableSlotDto } from '../types';
import type { DayOption } from '../dateStrip';

const DAYS: DayOption[] = [
  { date: '2026-12-07', label: 'пн', isMondayFirst: 0 },
  { date: '2026-12-08', label: 'вт', isMondayFirst: 1 },
];

const slot = (start: string, end: string, barbers: string[] = ['br-1']): AvailableSlotDto => ({
  start,
  end,
  barbers,
});

const BY_DATE: Record<string, AvailableSlotDto[]> = {
  '2026-12-07': [slot('10:00', '10:15'), slot('10:15', '10:30', [])],
  '2026-12-08': [slot('10:00', '10:15')],
};

function renderGrid(overrides: Partial<ComponentProps<typeof AvailabilityGrid>> = {}) {
  const onPick = jest.fn();
  const onRefresh = jest.fn();
  render(
    <AvailabilityGrid
      days={DAYS}
      byDate={BY_DATE}
      date="2026-12-07"
      selectedSlot={null}
      updatedAt={new Date(2026, 11, 7, 14, 5).getTime()}
      onRefresh={onRefresh}
      onPick={onPick}
      {...overrides}
    />
  );
  return { onPick, onRefresh };
}

describe('AvailabilityGrid', () => {
  it('будує рядки з унікальних стартів усіх днів, відсортовані', () => {
    expect(gridTimes(BY_DATE)).toEqual(['10:00', '10:15']);
    expect(gridTimes({})).toEqual([]);
  });

  it('показує сітку «день × час» і час останнього оновлення', () => {
    renderGrid();

    expect(screen.getByRole('table', { name: 'Вільні вікна на два тижні' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /пн/ })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /вт/ })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: '10:00' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/Оновлено о \d{2}:\d{2}/);
  });

  it('вільна клітинка віддає день і слот у onPick', () => {
    const { onPick } = renderGrid();

    fireEvent.click(screen.getByRole('button', { name: '10:00–10:15, пн 07.12, вільно' }));

    expect(onPick).toHaveBeenCalledWith('2026-12-07', BY_DATE['2026-12-07']![0]);
  });

  it('зайнятий слот disabled і не викликає onPick', () => {
    const { onPick } = renderGrid();

    const busy = screen.getByRole('button', { name: '10:15–10:30, пн 07.12, зайнято' });
    expect(busy).toBeDisabled();
    fireEvent.click(busy);
    expect(onPick).not.toHaveBeenCalled();
  });

  it('позначає обраний слот лише в його день', () => {
    renderGrid({ selectedSlot: BY_DATE['2026-12-07']![0]! });

    expect(
      screen.getByRole('button', { name: '10:00–10:15, пн 07.12, вільно' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: '10:00–10:15, вт 08.12, вільно' })
    ).toHaveAttribute('aria-pressed', 'false');
  });

  it('кнопка оновлення викликає onRefresh; порожня сітка має підказку', () => {
    const { onRefresh } = renderGrid({ byDate: {} });

    fireEvent.click(screen.getByRole('button', { name: 'Оновити вільні вікна' }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(screen.getByText('На найближчі два тижні вільних вікон немає.')).toBeInTheDocument();
  });

  it('показує стан завантаження замість сітки', () => {
    renderGrid({ loading: true });

    expect(document.querySelector('[aria-busy="true"]')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});

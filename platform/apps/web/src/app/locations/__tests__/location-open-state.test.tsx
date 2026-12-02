import { act, render, screen } from '@testing-library/react';
import { LocationOpenState } from '../LocationOpenState';

// T-4820 продовжений: «Відкрито зараз» — стан на момент показу, а не знімок
// серверного рендера, який лежить у кеші сторінки.

const monday = [
  { dayOfWeek: 0, open: '10:00', close: '20:00', closed: false },
];

describe('LocationOpenState', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('recomputes the state from the clock after mount', () => {
    jest.setSystemTime(new Date('2026-11-30T21:30:00'));
    render(<LocationOpenState hours={monday} initialNow="2026-11-30T12:00:00" />);

    expect(screen.getByText(/Сьогодні: 10:00–20:00/)).toBeTruthy();
    expect(screen.getByText(/Зачинено/)).toBeTruthy();
  });

  it('flips the badge when the studio closes', () => {
    jest.setSystemTime(new Date('2026-11-30T19:59:00'));
    render(<LocationOpenState hours={monday} initialNow="2026-11-30T19:59:00" />);
    expect(screen.getByText(/Відкрито зараз/)).toBeTruthy();

    act(() => {
      jest.setSystemTime(new Date('2026-11-30T20:01:00'));
      jest.advanceTimersByTime(60_000);
    });

    expect(screen.getByText(/Зачинено/)).toBeTruthy();
  });

  it('renders nothing when the record has no hours for today', () => {
    jest.setSystemTime(new Date('2026-11-30T12:00:00'));
    const { container } = render(<LocationOpenState hours={[]} initialNow="2026-11-30T12:00:00" />);
    expect(container.textContent).toBe('');
  });
});

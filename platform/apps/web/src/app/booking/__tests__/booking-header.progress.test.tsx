import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import BookingHeader from '../BookingHeader';

describe('Page-level loading indicator (T-053as)', () => {
  it('shows the progress bar while a step is loading', () => {
    render(<BookingHeader loading />);
    expect(screen.getByRole('progressbar', { name: 'Завантаження кроку запису' })).toBeVisible();
  });

  it('hides the progress bar when nothing is loading', () => {
    render(<BookingHeader />);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});

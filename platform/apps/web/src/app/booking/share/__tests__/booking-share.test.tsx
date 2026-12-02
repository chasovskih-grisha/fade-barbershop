// T-053t: кнопка поширення на підтвердженні. Системний share-sheet отримує
// адресу з UTM, а без нього адреса копіюється з тим самим джерелом.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BookingShare } from '../BookingShare';

const writeText = jest.fn();

beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });
  Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
});

describe('BookingShare', () => {
  it('показує посилання соцмереж із utm-джерелом каналу', async () => {
    render(<BookingShare />);

    const telegram = await screen.findByRole('link', { name: 'Telegram' });
    expect(telegram).toHaveAttribute('href', expect.stringContaining('utm_source%3Dtelegram'));
    expect(screen.getByRole('link', { name: 'Facebook' })).toHaveAttribute('target', '_blank');
  });

  it('копіює адресу запису, коли системного share-sheet немає', async () => {
    render(<BookingShare />);

    fireEvent.click(screen.getByRole('button', { name: 'Поділитися записом' }));

    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const copied = new URL(writeText.mock.calls[0][0]);
    expect(copied.pathname).toBe('/booking');
    expect(copied.searchParams.get('utm_source')).toBe('native');
    expect(await screen.findByText('Посилання скопійовано')).toBeInTheDocument();
  });
});

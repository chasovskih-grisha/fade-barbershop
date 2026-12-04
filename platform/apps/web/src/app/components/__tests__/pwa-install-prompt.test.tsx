import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PwaInstallPrompt } from '../PwaInstallPrompt';
import { INSTALL_DISMISSED_KEY } from '@/lib/pwa-install';

function installEvent(outcome: 'accepted' | 'dismissed') {
  const event = new Event('beforeinstallprompt') as Event & {
    prompt: jest.Mock;
    userChoice: Promise<{ outcome: string }>;
  };
  event.prompt = jest.fn().mockResolvedValue(undefined);
  event.userChoice = Promise.resolve({ outcome });
  return event;
}

describe('PwaInstallPrompt (T-053k)', () => {
  beforeEach(() => window.localStorage.clear());

  it('stays hidden until the browser reports an installable app', () => {
    render(<PwaInstallPrompt />);
    expect(screen.queryByRole('region', { name: 'Встановлення застосунку' })).toBeNull();
  });

  it('shows the CTA after beforeinstallprompt and installs on click', async () => {
    render(<PwaInstallPrompt />);
    const event = installEvent('accepted');
    await act(async () => {
      window.dispatchEvent(event);
    });

    await userEvent.click(screen.getByRole('button', { name: 'Встановити' }));
    expect(event.prompt).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('region', { name: 'Встановлення застосунку' })).toBeNull();
  });

  it('remembers a dismissed prompt and does not ask again', async () => {
    render(<PwaInstallPrompt />);
    await act(async () => {
      window.dispatchEvent(installEvent('accepted'));
    });
    await userEvent.click(screen.getByRole('button', { name: 'Не зараз' }));

    expect(window.localStorage.getItem(INSTALL_DISMISSED_KEY)).toBe('1');
    expect(screen.queryByRole('region', { name: 'Встановлення застосунку' })).toBeNull();
  });
});

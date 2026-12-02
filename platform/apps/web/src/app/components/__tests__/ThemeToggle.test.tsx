// T-053v: кнопка перемикання теми — доступна назва й стан.

import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeToggle } from '../ThemeToggle';

function mockMatchMedia(matches: boolean) {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe('ThemeToggle', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockMatchMedia(true);
  });

  it('у темній темі пропонує перейти у світлу', () => {
    render(<ThemeToggle />);
    const button = screen.getByRole('button', { name: 'Увімкнути світлу тему' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('клік перемикає на світлу тему', () => {
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole('button', { name: 'Увімкнути світлу тему' }));
    expect(screen.getByRole('button', { name: 'Увімкнути темну тему' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});

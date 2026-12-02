// T-053v: розв'язання теми (system/light/dark) і застосування до <html>.

import { renderHook, act } from '@testing-library/react';
import { useThemePreference, resolveTheme, THEME_STORAGE_KEY } from './useThemePreference';

function mockMatchMedia(matches: boolean) {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe('resolveTheme', () => {
  it('system → за системною преференцією', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });

  it('явний вибір перекриває систему', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});

describe('useThemePreference', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockMatchMedia(true);
  });

  it('за замовчуванням бере системну тему й ставить data-theme', () => {
    const { result } = renderHook(() => useThemePreference());
    expect(result.current.choice).toBe('system');
    expect(result.current.resolved).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('ручний вибір перемикає тему і зберігається', () => {
    const { result } = renderHook(() => useThemePreference());
    act(() => result.current.setChoice('light'));
    expect(result.current.resolved).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('читає збережений вибір при монтуванні', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    const { result } = renderHook(() => useThemePreference());
    expect(result.current.choice).toBe('light');
    expect(result.current.resolved).toBe('light');
  });
});

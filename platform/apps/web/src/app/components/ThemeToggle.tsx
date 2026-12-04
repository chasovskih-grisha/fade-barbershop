'use client';

import { IconButton } from '@fade/ui';
import { useThemePreference } from '@/app/hooks/useThemePreference';

export function ThemeToggle() {
  const { resolved, setChoice } = useThemePreference();
  const next = resolved === 'dark' ? 'light' : 'dark';

  return (
    <IconButton
      name={resolved === 'dark' ? 'sun' : 'moon'}
      variant="secondary"
      label={next === 'dark' ? 'Увімкнути темну тему' : 'Увімкнути світлу тему'}
      aria-pressed={resolved === 'dark'}
      onClick={() => setChoice(next)}
    />
  );
}

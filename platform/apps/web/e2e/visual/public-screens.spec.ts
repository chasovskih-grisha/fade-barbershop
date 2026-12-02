// Знімки публічних екранів у трьох viewport-проєктах (T-4624).
// Запуск: `pnpm e2e:visual` з кореня — очікує живі web :3001 і API :13000.

import { test, expect } from '@playwright/test';

const PUBLIC_SCREENS = [
  { name: 'home', path: '/' },
  { name: 'booking', path: '/booking' },
  { name: 'services', path: '/services' },
  { name: 'barbers', path: '/barbers' },
  { name: 'locations', path: '/locations' },
];

for (const screen of PUBLIC_SCREENS) {
  test(`знімок екрана ${screen.name}`, async ({ page }) => {
    await page.goto(screen.path, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot(`${screen.name}.png`, { fullPage: true });
  });
}

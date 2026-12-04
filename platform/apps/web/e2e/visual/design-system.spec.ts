// Візуальні еталони дизайн-системи: сторінка /design-system і публічні
// поверхні, які вона описує. Еталони знімаються лише в Linux-контейнері, що
// збігається з CI (docs/testing-guidelines.md §1.7):
//   WEB_PORT=3001 pnpm e2e:visual:update
// Далі `pnpm e2e:visual` порівнює новий рендер із збереженими знімками.

import { test, expect } from '@playwright/test';

const PAGES = [
  { name: 'design-system', path: '/design-system' },
  { name: 'home', path: '/' },
  { name: 'services', path: '/services' },
  { name: 'locations', path: '/locations' },
  { name: 'barbers', path: '/barbers' },
] as const;

for (const page of PAGES) {
  test(`visual: ${page.name}`, async ({ page: browserPage }) => {
    await browserPage.goto(page.path);
    await browserPage.evaluate(() => document.fonts.ready);
    // Анімації вимкнені конфігом; ще чекаємо, щоб layout устоявся.
    await browserPage.waitForTimeout(300);
    await expect(browserPage).toHaveScreenshot(`${page.name}.png`, { fullPage: true });
  });
}

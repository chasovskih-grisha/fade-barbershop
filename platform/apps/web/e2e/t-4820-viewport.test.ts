import { test, expect } from '@playwright/test';

test('LocationCard does not scroll sideways at 320px and 1280px', async ({ page }) => {
  // Set viewport to 320px (mobile)
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('http://127.0.0.1:13001/locations');

  // Wait for cards to load - use id prefix selector
  await page.waitForSelector('[id^="studio-card-"]', { timeout: 5000 });

  // Check that the card container has no horizontal scroll at 320px
  const card = page.locator('[id^="studio-card-"]').first();
  const { scrollWidth: sw320, clientWidth: cw320 } = await card.evaluate((el: HTMLElement) => ({
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth
  }));
  expect(sw320).toBeLessThanOrEqual(cw320);

  // Set viewport to 1280px (desktop)
  await page.setViewportSize({ width: 1280, height: 720 });

  // Wait for re-render
  await page.waitForTimeout(500);

  // Check again at 1280px
  const card2 = page.locator('[id^="studio-card-"]').first();
  const { scrollWidth: sw1280, clientWidth: cw1280 } = await card2.evaluate((el: HTMLElement) => ({
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth
  }));
  expect(sw1280).toBeLessThanOrEqual(cw1280);
});
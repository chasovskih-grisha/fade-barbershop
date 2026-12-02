import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: '320px', width: 320, height: 568 },
  { name: '375px', width: 375, height: 667 },
  { name: '414px', width: 414, height: 736 },
];

const PAGES = ['/', '/services', '/locations', '/barbers'];

test.describe('Brand lockup: no horizontal scroll', () => {
  for (const vp of VIEWPORTS) {
    for (const pagePath of PAGES) {
      test(`Brand lockup does not cause horizontal scroll at ${vp.name} on ${pagePath}`, async ({ page }) => {
        // Set viewport
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(`http://localhost:3001${pagePath}`);

        // Check html/body has no horizontal scroll
        const { scrollWidth: htmlSW, clientWidth: htmlCW } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(htmlSW).toBeLessThanOrEqual(htmlCW);

        // Also check body specifically
        const { scrollWidth: bodySW, clientWidth: bodyCW } = await page.evaluate(() => ({
          scrollWidth: document.body.scrollWidth,
          clientWidth: document.body.clientWidth,
        }));
        expect(bodySW).toBeLessThanOrEqual(bodyCW);
      });
    }
  }
});
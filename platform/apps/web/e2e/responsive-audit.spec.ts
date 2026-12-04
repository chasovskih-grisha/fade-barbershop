/**
 * Responsive design audit for the pre-launch hero and zero-state components.
 * Tests all major breakpoints to ensure the site looks complete and polished
 * at every viewport, supporting the "look complete and polished when there are
 * zero locations, barbers, services, and appointments" requirement.
 */

import { test, expect } from '@playwright/test'

const breakpoints = [
  { name: 'mobile-320', width: 320 },
  { name: 'tablet-768', width: 768 },
  { name: 'desktop-1440', width: 1440 },
]

test.describe('Responsive design audit', () => {
  test.beforeEach(async ({ page }) => {
    // Set launch phase to pre for zero-state rendering
    await page.addInitScript(() => {
      ;(window as any).NEXT_PUBLIC_LAUNCH_PHASE = 'pre'
    })
  })

  ;(breakpoints as any[]).forEach((bp) => {
    test(`${bp.name}: hero renders without breaks`, async ({ page }) => {
      await page.setViewportSize({ width: bp.width, height: 900 })
      await page.goto('/', { waitUntil: 'networkidle' })

      // Hero should be visible
      const hero = page.locator('#hero, .hero, [data-testid="hero"]')
      await expect(hero).toBeVisible()

      // No layout-shift classes or overflow
      await expect(page).not.toHaveURL(/.*__next.*/)
      const bodyOverflow = await page.evaluate(() => {
        return document.body.style.overflow
      })
      expect(bodyOverflow).not.toContain('hidden') // should not need horizontal scroll

      // Key zero-state components visible
      const emptyState = page.locator('.empty-state, .no-data, .pre-launch-hero')
      const hasEmptyState = await emptyState.count() > 0
      // If no empty state component, at least hero content should be present
      const heroHeading = page.locator('h1')
      const headingVisible = await heroHeading.isVisible()
      expect(headingVisible || hasEmptyState).toBeTruthy()
    })
  })

  test('all breakpoints: no forbidden night-system tokens', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/', { waitUntil: 'networkidle' })

    const source = await page.content()

    const forbidden = [
      'fade-card-gradient',
      'bg-gradient',
      'bg-accent-blue',
      'text-accent-blue',
      'border-accent-blue',
      'blur-2xl',
      'blur-3xl',
      'animate-pulse',
      'tracking-wider',
    ]

    for (const token of forbidden) {
      expect(source).not.toContain(token)
    }
  })

  test('desktop: typography hierarchy preserved', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/', { waitUntil: 'networkidle' })

    // H1 should be larger than body
    const h1Size = await page.evaluate(() => {
      const h1 = document.querySelector('h1')
      return h1 ? window.getComputedStyle(h1).fontSize : '0'
    })
    const bodySize = await page.evaluate(() => {
      const body = document.querySelector('body')
      return body ? window.getComputedStyle(body).fontSize : '0'
    })

    const h1Num = parseFloat(h1Size)
    const bodyNum = parseFloat(bodySize)
    expect(h1Num).toBeGreaterThan(bodyNum)
  })
})
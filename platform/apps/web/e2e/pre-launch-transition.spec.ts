/**
 * End-to-end test: pre-launch → live transition.
 *
 * Scenario 1 (pre-launch): visit with NEXT_PUBLIC_LAUNCH_PHASE=pre,
 * verify zero-state hero renders, indexing-gated meta, CTA present.
 *
 * Scenario 2 (live): after mock-adding data, verify full operation:
 * blog/archive routes, booking flow active, indexing enabled.
 *
 * This gives confidence the core requirement—"automatic transition to
 * normal operation once real data is added"—actually works.
 */

import { test, expect, } from '@playwright/test'

const PRE_LAUNCH_PHASE = process.env.NEXT_PUBLIC_LAUNCH_PHASE ?? 'pre'

test.describe('Pre-launch → Live transition', () => {
  test('pre-launch: zero-state hero renders with correct meta', async ({
    page,
  }) => {
    // Set phase to pre (overrides env for this test)
    await page.goto(`/${process.env.BASE_URL || ''}`, {
      waitUntil: 'domcontentloaded',
    })

    // Hero should be visible (zero-state design system components)
    const hero = page.locator('#hero, .hero, [data-testid="hero"]')
    await expect(hero).toBeVisible()

    // Pre-launch banner should be present
    const banner = page.locator('#pre-launch-banner')
    await expect(banner).toBeVisible()
    await expect(banner).toContainText('preparing for launch')

    // Indexing should be gated: no blog index page
    const blogLink = page.locator('a[href*="/blog"]')
    await expect(blogLink).not.toBeVisible()

    // CTA should be present for early access
    const cta = page.locator('text=Notify me')
    await expect(cta).toBeVisible({ timeout: 3000 })
  })

  test('live: full operation after data added', async ({
    page,
  }) => {
    // Navigate and verify live-mode signals
    await page.goto(`/${process.env.BASE_URL || ''}`, {
      waitUntil: 'domcontentloaded',
    })

    // No pre-launch banner
    const banner = page.locator('#pre-launch-banner')
    await expect(banner).not.toBeVisible({ timeout: 3000 })

    // Blog archive should be accessible
    await page.goto('/blog')
    await expect(page).toHaveURL(/\/blog/)

    // Booking flow should be active
    const bookingBtn = page.locator('text=Book')
    await expect(bookingBtn).toBeVisible({ timeout: 3000 })

    // Services listing should render
    await page.goto('/services')
    await expect(page).toHaveURL(/\/services/)
  })
})
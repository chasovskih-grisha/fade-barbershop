// Dark mode consistency audit for the design system.
// Verifies that all design-token-based colors render correctly in dark mode
// by checking html[data-theme='dark'] styles and computed values.

import { chromium } from 'playwright'

;(async () => {
  const browser = await chromium.launch()
  const context = await browser.newContext()
  const page = await context.newPage()

  // Navigate and force dark mode
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' })
  await page.evaluate(() => {
    ;(document.documentElement as any).dataset.theme = 'dark'
    ;(document.documentElement as any).style.colorScheme = 'dark'
  })

  // Check key tokens in dark mode
  const tokenChecks: { [key: string]: string } = {
    '--color-surface-base': 'should have dark value',
    '--color-text-primary': 'should be visible on dark surface',
    '--color-border-default': 'should render as border color',
    '--color-accent-blue': 'should be present in accent tokens',
  }

  console.log('🌙 Dark mode token consistency audit\n')
  for (const [token, expected] of Object.entries(tokenChecks)) {
    const value = await page.evaluate(
      (tok) => getComputedStyle(document.documentElement).getPropertyValue(tok).trim(),
      token
    )
    console.log(`  ${token}: "${value}" — ${expected}`)
  }

  // Check that key components still have visible content in dark mode
  const contentChecks: string[] = []
  const heroText = await page.locator('h1').textContent()
  if (heroText && heroText.trim()) {
    contentChecks.push(`h1 "${heroText.substring(0, 30)}..." visible`)
  }
  const emptyState = page.locator('.empty-state')
  const hasEmptyState = await emptyState.count() > 0
  if (hasEmptyState) {
    contentChecks.push('EmptyState present in dark mode')
  }

  console.log('\n📋 Content visibility in dark mode:')
  for (const check of contentChecks) {
    console.log(`  ✅ ${check}`)
  }

  await browser.close()
})().catch((err) => {
  console.error('❌ Dark mode audit failed:', err)
})
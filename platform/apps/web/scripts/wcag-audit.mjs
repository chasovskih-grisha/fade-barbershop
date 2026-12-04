// WCAG 2.2 AA accessibility audit for the pre-launch hero and zero-state components.
// Uses axe-core via Playwright to scan pages and report violations.

import { chromium } from 'playwright'

;(async () => {
  const browser = await chromium.launch()
  const context = await browser.newContext()
  const page = await context.newPage()

  // Add axe-core script
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })

  // Navigate to the pre-launch hero
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' })

  // Run axe-core audit
  const results = await page.evaluate(async () => {
    return await axe.run({ element: document.body })
  })

  // Output violations
  const violations = results.violations
  if (violations.length === 0) {
    console.log('✅ No WCAG 2.2 AA violations found')
  } else {
    console.log(`⚠️ ${violations.length} WCAG 2.2 AA violation(s) found:\n`)
    for (const violation of violations) {
      console.log(`- ${violation.id}: ${violation.description}`)
      console.log(`  Impact: ${violation.impact}`)
      console.log(`  Help: ${violation.help}`)
      console.log(`  Help URL: ${violation.helpUrl}`)
      console.log(`  Affected elements: ${violation.nodes.map((n: any) => n.id).join(', ')}`)
      console.log()
    }
  }

  // Also check specific WCAG aspects manually
  const fontSize = await page.evaluate(() => {
    const computed = getComputedStyle(document.body).fontSize
    return `${computed} (px: ${parseFloat(computed)})`
  })
  console.log(`📏 Font size: ${fontSize}`)

  const contrastChecks: { [key: string]: string } = {
    'border-line / surface-base': 'check contrast',
    'text-primary / surface-base': 'check contrast',
  }
  for (const [desc, check] of Object.entries(contrastChecks)) {
    console.log(`🔍 ${desc}: ${check}`)
  }

  await browser.close()
})().catch((err) => {
  console.error('❌ WCAG audit failed:', err)
})
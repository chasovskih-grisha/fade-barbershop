// Critical CSS extraction for the pre-launch hero route.
// Ensures above-the-fold styles are inlined so the zero-state page
// looks complete and polished instantly, without waiting for CSS download.

/**
 * Configures PurgeCSS to only keep styles used on the pre-launch hero route,
 * then extracts critical CSS inline via the `critical` npm package.
 *
 * Run: node scripts/critical-hero.js
 *
 * This is called from next.config.js via the `generateCriticalCSS` hook.
 */
const fs = require('fs')
const path = require('path')
const { critical } = require('critical')

const DIST_DIR = path.resolve('./.next')
const HERO_HTML = path.resolve('./app/pre-launch/hero.html') // will be created in step 5
const OUTPUT_CSS = path.resolve('./app/globals.css')
const CRITICAL_OUT = path.resolve('./app/critical.css')

if (!fs.existsSync(HERO_HTML)) {
  console.warn('⚠️ Hero HTML not found — skip critical CSS extraction')
  process.exit(0)
}

// Read the hero HTML to determine used CSS selectors
const heroHtml = fs.readFileSync(HERO_HTML, 'utf8')

// Read globals.css and extract all Tailwind directives
const globalsCss = fs.readFileSync(OUTPUT_CSS, 'utf8')

// Use critical to extract above-the-fold CSS
critical.generate({
  inlineLimit: 500, // inline CSS under 500 bytes
  src: HERO_HTML,
  dest: CRITICAL_OUT,
  css: [OUTPUT_CSS],
  width: 375, // mobile viewport
  height: 667, // iPhone 8/SE height
  inline: true,
  minify: true,
}).then(() => {
  console.log('✅ Critical CSS extracted to', CRITICAL_OUT)
  // Prepend critical CSS before tailwind @tailwind utilities in globals.css
  const existing = fs.readFileSync(OUTPUT_CSS, 'utf8')
  const criticalCss = fs.readFileSync(CRITICAL_OUT, 'utf8')
  const updated = criticalCss + '\n' + existing.replace(
    "@tailwind base;",
    "@tailwind base;\n/* Critical hero inlined */"
  )
  fs.writeFileSync(OUTPUT_CSS, updated)
  console.log('✅ Updated', OUTPUT_CSS, 'with inlined critical CSS')
}).catch((err) => {
  console.error('❌ Critical CSS extraction failed:', err.message)
  process.exit(1)
})
// Lighthouse CI configuration for pre-launch performance budget.
// Enforces that the hero/zero-state page meets performance targets so the
// site "looks complete and polished" instantly (fast LCP, no font blocking).

module.exports = {
  ci: {
    collect: {
      url: ['http://localhost:3000/'],
      startCommand: 'bun run dev', // or 'next dev -p 13001'
      staticDistDir: '.next',
    },
    assert: {
      assertions: {
        // LCP must be < 1.5s on 3G
        'hero-image-lcp': ['hero-element img, .hero-text h1, .fade-card-gradient', { maxNumericValue: 1500 }],
        // Total byte weight < 500KB
        'total-byte-weight': ['*.{html,css,js,png,jpg}', { maxByteWeight: 500 * 1024 }],
        // No font blocking (font-display: swap already in CSS)
        'font-display-swap': 'error',
        // All images must have width/height attributes or be SVG
        'images-have-useful-alt': 'error',
      },
    },
  },
  assert: {
    configuration: {
      headless: true,
    },
  },
}
# T-270r · SEO optimization shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270c, T-2600a
- **StoryPoints**: 5

## What

SEO optimization for online shop:
- Product page meta tags
- Structured data (Product schema)
- Canonical URLs
- Sitemap.xml generation
- Robots.txt optimization
- Page speed optimization (T-053d pattern)
- Mobile-first indexing
- Rich snippets

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Meta tags are correct.
- `apps/web/src/app/__tests__/seo-invariants.test.ts` — Proves: Meta tags are correct.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/__tests__/seo-invariants.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/__tests__/seo-invariants.test.ts` exit 0

## Sources

- T-2600a (SEO optimization)
- T-4599 (Search Console GA4 linkage)
- SEO guidelines

## Done

- [ ] Meta tags are correct
- [ ] Structured data is valid
- [ ] Canonical URLs work
- [ ] Sitemap is generated
- [ ] Robots.txt is optimized
- [ ] Page speed is optimized
- [ ] Rich snippets work

## Risks

- [ ] **Algorithm changes**: Google may change ranking factors

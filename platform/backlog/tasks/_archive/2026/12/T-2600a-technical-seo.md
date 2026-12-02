# T-2600a · Technical SEO (6/30)

- **Stage**: M5 (phase 30) · **Tags**: seo · **Complexity**: middle · **Depends on**: T-025
- **StoryPoints**: 6

## What
Configure technical SEO: sitemap.xml, robots.txt, canonical tags, structured data, JSON-LD schema.org, microdata for services and locations. CI integration for automated checks.

## Why
Technical aspects affect indexing. The site must be accessible for search crawlers. Automated checks prevent regressions.

## Sources
- roadmap phase 26 (SEO source)
- Google Search Console
- `src/api/sitemap.ts`

## Done
- [ ] Sitemap generated
- [ ] Robots.txt configured
- [ ] Microdata added

## Implementation plan

- `apps/web/src/app/robots.ts` — canonical host is trimmed, so `NEXT_PUBLIC_SITE_URL` with a trailing slash does not produce `//sitemap.xml`.
- `apps/web/src/app/sitemap.ts` — same normalization for every sitemap URL.
- `apps/web/src/app/__tests__/seo-invariants.test.ts` — asserts robots and sitemap stay canonical when the configured host ends with a slash.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/__tests__/seo-invariants.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/__tests__/seo-invariants.test.ts` exit 0

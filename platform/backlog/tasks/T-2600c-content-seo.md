# T-2600c · Content SEO (8/38)

- **Stage**: M5 (phase 30) · **Tags**: content, seo, marketing · **Complexity**: middle · **Dependencies**: T-031, T-250
- **StoryPoints**: 8

## What

Slice 3/5 of parent T-2600: semantic core (UA), blog content plan, service/location text optimization, LSI/intent for target queries "barbershop Kyiv" etc.



## Implementation plan

- `apps/api/src/content/domain/seo-block.ts` — Semantic core and content plan fixed.
- `apps/api/src/content/application/get-seo-block.ts` — Service/location texts optimized for target queries.
- `apps/api/src/content/application/update-seo-block.ts` — First article batch by plan published.
- `apps/api/src/content/domain/seo-block.spec.ts` — Proves: Semantic core and content plan fixed.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/content/domain/seo-block.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/content/domain/seo-block.spec.ts` exit 0

## Why

Technical SEO without content doesn't work: pages exist — no positions. Synergy with blog (T-031/T-2300).

## Requirement sources

- roadmap phase 26 (SEO source)
- T-2300 (blog: articles, categories)

## Done

- [ ] Semantic core and content plan fixed
- [ ] Service/location texts optimized for target queries
- [ ] First article batch by plan published

## Dependencies

- T-2600d (SEO-performance)

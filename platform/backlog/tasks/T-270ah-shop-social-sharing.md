# T-270ah · Social sharing shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, marketing · **Complexity**: junior · **Depends on**: T-270d, T-053t pattern
- **StoryPoints**: 3

## What

Social sharing для online shop:
- Share buttons on products
- OG tags for products
- Pinterest integration
- Instagram sharing
- UTM parameters on shared links
- Share preview generation
- Social analytics tracking

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Share buttons працюють.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Share buttons працюють.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-053t (social sharing pattern)
- marketing requirements
- OG tags standard

## Done

- [ ] Share buttons працюють
- [ ] OG tags коректні
- [ ] Pinterest працює
- [ ] Instagram працює
- [ ] UTM parameters працюють
- [ ] Preview generation працює
- [ ] Analytics tracking працює

## Risks

- [ ] **Platform changes**: social APIs можуть змінитися

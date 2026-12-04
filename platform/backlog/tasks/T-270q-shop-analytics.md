# T-270q · Analytics shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, analytics · **Complexity**: middle · **Depends on**: T-270f, T-110
- **StoryPoints**: 5

## What

Analytics for online shop:
- E-commerce tracking (GA4)
- Product view tracking
- Add to cart tracking
- Checkout funnel analysis
- Conversion rate tracking
- AOV (Average Order Value)
- Revenue by product/category
- Attribution modeling

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — E-commerce tracking works.
- `apps/web/src/lib/analytics.ts` — Product view tracking works.
- `apps/web/scripts/launch-analytics.ts` — Add to cart tracking works.
- `apps/web/src/lib/analytics/__tests__/utm-defaults.test.ts` — Proves: E-commerce tracking works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/__tests__/utm-defaults.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/__tests__/utm-defaults.test.ts` exit 0

## Sources

- T-110 (analytics context)
- T-111 (analytics dashboard)
- T-4597 (GA4 tags)
- online-shop.md

## Done

- [ ] E-commerce tracking works
- [ ] Product view tracking works
- [ ] Add to cart tracking works
- [ ] Funnel analysis works
- [ ] Conversion tracking works
- [ ] AOV tracking works
- [ ] Revenue tracking works
- [ ] Attribution works

## Risks

- [ ] **Data accuracy**: different sources can show different numbers

# T-270an · Customer segments shop.fade.com.ua

- **Stage**: M5 (phase 26) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270x, T-4424
- **StoryPoints**: 5

## What

Customer segments for online shop:
- Dynamic customer segments
- Segment-based pricing
- Segment-based promotions
- Segment analytics
- Manual segment management
- Integration with customer tags (T-4424)
- CRM integration (T-060)

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Dynamic segments work.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Dynamic segments work.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-4424 (customer tags)
- T-060 (CRM profiles)
- marketing best practices

## Done

- [ ] Dynamic segments work
- [ ] Pricing works
- [ ] Promotions work
- [ ] Analytics work
- [ ] Manual management works
- [ ] Integration works

## Risks

- [ ] **Privacy**: segmentation may raise privacy concerns

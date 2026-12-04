# T-270am · A/B testing shop.fade.com.ua

- **Stage**: M5 (phase 26) · **Tags**: frontend, analytics · **Complexity**: middle · **Depends on**: T-270c, T-110
- **StoryPoints**: 5

## What

A/B testing для online shop:
- Test product page layouts
- Test checkout flows
- Test CTA buttons
- Test pricing displays
- Test search algorithms
- Integration з analytics (T-110)
- Statistical significance analysis

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Framework Implemented.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Framework Implemented.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-110 (analytics context)
- T-4598 (GA4 experiments)
- A/B testing best practices

## Done

- [ ] Framework Implemented
- [ ] 3 експерименти запущено
- [ ] Конверсія трекається
- [ ] Statistical significance працює
- [ ] Admin panel працює

## Risks

- [ ] **Sample size**: недостатньо трафіку для значущих результатів

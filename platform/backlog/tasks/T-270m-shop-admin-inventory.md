# T-270m · Admin inventory management shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, admin · **Complexity**: middle · **Depends on**: T-270l, T-272
- **StoryPoints**: 5

## What

Admin inventory management для online shop:
- Product CRUD operations
- Variant management
- Stock level adjustments
- Bulk import/export
- Low stock indicators
- Inventory reports
- Location-specific stock

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — CRUD працює.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: CRUD працює.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-272 (shop admin)
- SHOP-ADM-01
- admin-screens.md §15

## Done

- [ ] CRUD працює
- [ ] Variant management працює
- [ ] Stock adjustments працюють
- [ ] Import/export працюють
- [ ] Low stock indicators працюють
- [ ] Reports працюють
- [ ] Location-specific stock працює

## Risks

- [ ] **Data integrity**: bulk operations можуть пошкодити дані

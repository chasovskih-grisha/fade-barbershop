# T-270l · Stock management shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270, T-272
- **StoryPoints**: 5

## What

Stock management для online shop:
- Stock levels by location
- Low stock alerts
- Out-of-stock handling
- Stock reservation (T-271 shop-lite)
- Stock synchronization across locations
- Bulk stock updates
- Stock history tracking

## Implementation plan

- `apps/api/src/shop/application/set-stock.ts` — Stock levels працюють.
- `apps/web/src/lib/analytics/analytics-shop.ts` — Low stock alerts працюють.
- `apps/api/src/shop/application/shop-variants-stock.spec.ts` — Proves: Stock levels працюють.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-variants-stock.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-variants-stock.spec.ts` exit 0

## Sources

- T-270 (shop context)
- T-271 (shop-lite reserve)
- T-272 (shop admin)
- online-shop.md

## Done

- [ ] Stock levels працюють
- [ ] Low stock alerts працюють
- [ ] Out-of-stock handling працює
- [ ] Reservation працює
- [ ] Sync працює
- [ ] Bulk updates працюють
- [ ] History tracking працює

## Risks

- [ ] **Stock conflicts**: одновременні закази можуть конфліктувати

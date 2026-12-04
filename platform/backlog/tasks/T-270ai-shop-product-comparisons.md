# T-270ai · Product comparisons shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270d, T-270y
- **StoryPoints**: 5

## What

Product comparisons for online shop:
- Compare products side-by-side
- Feature comparison table
- Price comparison
- Review comparison
- Add to cart from comparison
- Share comparison
- Comparison analytics

## Implementation plan

- `apps/api/src/shop/infrastructure/shop-product-row.ts` — Side-by-side works.
- `apps/api/src/shop/infrastructure/shop-product-write.ts` — Feature table works.
- `apps/api/src/shop/infrastructure/admin-shop-products.controller.ts` — Price comparison works.
- `apps/api/src/shop/infrastructure/shop-product-row.spec.ts` — Proves: Side-by-side works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/infrastructure/shop-product-row.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/infrastructure/shop-product-row.spec.ts` exit 0

## Sources

- T-270y (product recommendations)
- ux-guidelines (comparison UX)
- T-270 (shop context)

## Done

- [ ] Side-by-side works
- [ ] Feature table works
- [ ] Price comparison works
- [ ] Review comparison works
- [ ] Add to cart works
- [ ] Share works
- [ ] Analytics work

## Risks

- [ ] **Complexity**: comparison can be confusing

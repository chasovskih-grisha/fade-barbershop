# T-270be · Reorder products shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: junior · **Depends on**: T-270x, T-4471
- **StoryPoints**: 3

## What

Reorder products for online shop:
- Order history with "Reorder" button
- Quick reorder from order details
- Batch reorder from multiple orders
- Integration with reorder context (T-4471)
- Reorder analytics
- Automatic replenishment suggestions

## Implementation plan

- `apps/api/src/shop/infrastructure/admin-shop-products.controller.ts` — Reorder button works.
- `apps/api/src/shop/application/list-products.ts` — Quick reorder works.
- `apps/api/src/shop/infrastructure/admin-shop-products.dto.ts` — Batch reorder works.
- `apps/api/src/shop/infrastructure/admin-shop-products.controller.spec.ts` — Proves: Reorder button works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/infrastructure/admin-shop-products.controller.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/infrastructure/admin-shop-products.controller.spec.ts` exit 0

## Sources

- T-4471 (wishlist and reorder)
- T-270x (customer accounts)
- e-commerce best practices

## Done

- [ ] Reorder button works
- [ ] Quick reorder works
- [ ] Batch reorder works
- [ ] Integration works
- [ ] Analytics work
- [ ] Suggestions work

## Risks

- [ ] **Stock changes**: reordered items may be unavailable

# T-270bg · Product bundles shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Dependencies**: T-270c, T-270
- **StoryPoints**: 5

## What

Product bundles for online shop:
- Bundle creation (multiple products as one)
- Bundle pricing (discounted price)
- Bundle components display
- Add bundle to cart
- Bundle-specific inventory
- Bundle analytics
- Bundle customization (optional)

## Requirement sources

- T-270 (shop context)
- T-270y (product recommendations)
- e-commerce best practices

## Implementation plan

- `apps/api/src/shop/infrastructure/shop-product-row.ts` — Bundle creation works.
- `apps/api/src/shop/infrastructure/shop-product-write.ts` — Bundle pricing works.
- `apps/api/src/shop/infrastructure/admin-shop-products.controller.ts` — Components display works.
- `apps/api/src/shop/application/bundles.spec.ts` — Proves: Bundle creation works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/bundles.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/bundles.spec.ts` exit 0

## Done

- [ ] Bundle creation works
- [ ] Bundle pricing works
- [ ] Components display works
- [ ] Add to cart works
- [ ] Inventory works
- [ ] Analytics work
- [ ] Customization works

## Risks

- [ ] **Complexity**: bundles may be confusing to manage

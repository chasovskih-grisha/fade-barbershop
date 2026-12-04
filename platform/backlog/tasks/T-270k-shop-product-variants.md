# T-270k · Product variants shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270d, T-270
- **StoryPoints**: 5

## What

Product variants для online shop:
- Variant management (color, size, volume)
- Variant-specific pricing
- Variant-specific stock
- Variant images
- Variant selection UI
- Out-of-stock variant handling
- Default variant selection

## Implementation plan

- `apps/api/src/shop/infrastructure/shop-product-row.ts` — Variant management працює.
- `apps/api/src/shop/infrastructure/shop-product-write.ts` — Variant pricing працює.
- `apps/api/src/shop/infrastructure/admin-shop-products.controller.ts` — Variant stock працює.
- `apps/api/src/shop/application/shop-variants-stock.spec.ts` — Proves: Variant management працює.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-variants-stock.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-variants-stock.spec.ts` exit 0

## Sources

- T-270 (shop context)
- SHOP-002/003
- online-shop.md

## Done

- [ ] Variant management працює
- [ ] Variant pricing працює
- [ ] Variant stock працює
- [ ] Variant images працюють
- [ ] Selection UI працює
- [ ] Out-of-stock handling працює
- [ ] Default selection працює

## Risks

- [ ] **Complexity**: багато варіантів може заплутати користувачів

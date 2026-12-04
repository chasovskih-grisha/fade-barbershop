# T-270d · Product detail page shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270c, T-270
- **StoryPoints**: 5

## What

Product detail page for online shop:
- Product image gallery
- Product description (rich text)
- Product variants (color, size, volume)
- Stock availability display
- Related products
- Add to cart button
- Reviews section (future)
- Product specifications

## Implementation plan

- `apps/api/src/shop/domain/product-details.ts` — Image gallery works.
- `apps/api/src/shop/infrastructure/shop-product-row.ts` — Description is displayed.
- `apps/api/src/shop/infrastructure/shop-product-write.ts` — Variants work.
- `apps/api/src/shop/domain/product-details.spec.ts` — Proves: Image gallery works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/domain/product-details.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/domain/product-details.spec.ts` exit 0

## Sources

- T-270 (shop context)
- online-shop.md (product specifications)
- design-system.md

## Done

- [ ] Image gallery works
- [ ] Description is displayed
- [ ] Variants work
- [ ] Stock is shown
- [ ] Related products work
- [ ] Add to cart works
- [ ] Specifications are shown

## Risks

- [ ] **Data accuracy**: stock may be outdated

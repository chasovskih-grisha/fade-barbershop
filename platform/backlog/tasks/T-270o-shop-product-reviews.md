# T-270o · Product Reviews shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270d, T-151
- **StoryPoints**: 5

## What

Product reviews for online shop:
- Rating system (1-5 stars)
- Text reviews
- Photo reviews
- Verified purchase badge
- Review moderation
- Review aggregation
- Reviews in product detail page

## Implementation plan

- `apps/api/src/shop/infrastructure/shop-product-row.ts` — Rating system (1-5 stars).
- `apps/api/src/shop/infrastructure/shop-product-write.ts` — Text reviews.
- `apps/api/src/shop/infrastructure/admin-shop-products.controller.ts` — Photo reviews.
- `apps/api/src/shop/infrastructure/shop-product-row.spec.ts` — Proves: Rating system (1-5 stars).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/infrastructure/shop-product-row.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/infrastructure/shop-product-row.spec.ts` exit 0


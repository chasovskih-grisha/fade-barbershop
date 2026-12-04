# T-270y · Product recommendations shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, ml · **Complexity**: middle · **Depends on**: T-270d, T-060
- **StoryPoints**: 5

## What

Product recommendations for online shop:
- Related products (by category)
- Frequently bought together
- Recommended for you (personalized)
- Best sellers
- New arrivals
- Seasonal recommendations
- Integration with CRM (T-060)

## Implementation plan

- `apps/api/src/shop/infrastructure/shop-product-row.ts` — Related products work.
- `apps/api/src/shop/infrastructure/shop-product-write.ts` — Frequently bought together work.
- `apps/api/src/shop/infrastructure/admin-shop-products.controller.ts` — Personalized works.
- `apps/api/src/shop/infrastructure/shop-product-row.spec.ts` — Proves: Related products work.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/infrastructure/shop-product-row.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/infrastructure/shop-product-row.spec.ts` exit 0

## Sources

- T-060 (CRM profiles)
- T-4445 (recommended services pattern)
- ML best practices

## Done

- [ ] Related products work
- [ ] Frequently bought together work
- [ ] Personalized works
- [ ] Best sellers work
- [ ] New arrivals work
- [ ] Seasonal works
- [ ] CRM integration works

## Risks

- [ ] **Relevance**: recommendations may be irrelevant

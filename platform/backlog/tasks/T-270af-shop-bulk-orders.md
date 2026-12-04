# T-270af · Bulk orders shop.fade.com.ua

- **Stage**: M6 (phase 40) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270e, T-270l
- **StoryPoints**: 5

## What

Bulk orders for online shop:
- Bulk order form
- Volume discounts
- Bulk pricing tiers
- Special delivery options
- Bulk payment processing
- Inventory allocation
- Integration with admin

## Implementation plan

- `apps/api/src/shop/infrastructure/shop-orders.controller.ts` — Bulk form works.
- `apps/api/src/shop/infrastructure/prisma-shop-order.repository.ts` — Volume discounts work.
- `apps/api/src/shop/domain/order.ts` — Pricing tiers work.
- `apps/api/src/shop/application/order.spec.ts` — Proves: Bulk form works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/order.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/order.spec.ts` exit 0

## Sources

- T-270 (shop context)
- T-270l (stock management)
- business requirements

## Done

- [ ] Bulk form works
- [ ] Volume discounts work
- [ ] Pricing tiers work
- [ ] Delivery options work
- [ ] Payment processing works
- [ ] Inventory allocation works
- [ ] Admin integration works

## Risks

- [ ] **Stock conflicts**: bulk orders may deplete inventory

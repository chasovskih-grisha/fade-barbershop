# T-270n · Admin order management shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, admin · **Complexity**: middle · **Depends on**: T-270f, T-272
- **StoryPoints**: 5

## What

Admin order management for online shop:
- Order list with filters
- Order detail view
- Status change (new → paid → shipped → delivered)
- Manual refund processing
- Tracking number updates
- Customer notes
- Order reports

## Implementation plan

- `apps/api/src/shop/infrastructure/shop-orders.controller.ts` — Order list works.
- `apps/api/src/shop/infrastructure/prisma-shop-order.repository.ts` — Detail view works.
- `apps/api/src/shop/domain/order.ts` — Status change works.
- `apps/api/src/shop/application/order.spec.ts` — Proves: Order list works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/order.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/order.spec.ts` exit 0

## Sources

- T-272 (shop admin)
- SHOP-ADM-02
- T-4476 (order statuses)

## Done

- [ ] Order list works
- [ ] Detail view works
- [ ] Status change works
- [ ] Refund processing works
- [ ] Tracking updates work
- [ ] Customer notes work
- [ ] Reports work

## Risks

- [ ] **Workflow complexity**: statuses can be confusing

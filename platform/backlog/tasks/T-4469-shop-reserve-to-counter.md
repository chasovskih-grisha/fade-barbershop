# T-4469 · Shop Product Reserve → In-Salon Sale

- **Stage**: M5 (phase 10) · **Tags**: backend, shop, inventory · **Complexity**: middle · **Dependencies**: T-271, T-272, T-4434
- **StoryPoints**: 5

## What

Link between online store order and physical sale: product reserve on order, in-salon sale (scanner) writes off from reserve, cancellation returns to stock (T-271), receipts separated (online vs. fiscal cash register).



## Implementation plan

- `apps/api/src/shop/domain/shop-events.ts` — Order reserves stock immediately.
- `apps/api/src/shop/application/shop.fakes.ts` — POS scanner recognizes online order reserve.
- `apps/api/src/shop/application/shop-errors.ts` — Cancellation restores stock correctly.
- `apps/api/src/shop/application/shop-catalog.spec.ts` — Proves: Order reserves stock immediately.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-catalog.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-catalog.spec.ts` exit 0

## Why

Prevents selling items in the salon that are already reserved online.

## Sources

- T-271 (shop lite reserve), T-272 (inventory), T-4434 (fiscal)

## Done

- [ ] Order reserves stock immediately
- [ ] POS scanner recognizes online order reserve
- [ ] Cancellation restores stock correctly
- [ ] Receipts account for reserve status

## Risks

- [ ] **Race conditions**: online order and in-salon checkout at the exact same moment — stock locking / transaction isolation.

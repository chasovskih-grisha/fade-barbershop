# T-4481 · Installment payment in shop

- **Stage**: M5 (phase 10) · **Tags**: backend, shop, finance · **Complexity**: middle · **Depends on**: T-275, T-4436
- **StoryPoints**: 8

## What

Installment plan for shop products (T-275): "installments" provider (partner payment organization) via card, without re-entering data; plan screen (amount/period/rate) at checkout, client limit check by provider, standard receipt (T-4434), provider payment status in log. Limitations: not for all categories, minimum amount.



## Implementation plan

- `apps/api/src/shop/domain/shop-events.ts` — Installment initialization at checkout; limit check; standard receipt.
- `apps/api/src/shop/application/shop.fakes.ts` — Provider payment status updates (in log with T-4404).
- `apps/api/src/shop/application/shop-errors.ts` — Cancellation/refund works with installments (test).
- `apps/api/src/shop/application/shop-catalog.spec.ts` — Proves: Installment initialization at checkout; limit check; standard receipt.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-catalog.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-catalog.spec.ts` exit 0

## Why

Items > average check (2-3K cream) are rarely bought together; installments increase purchases (required by CLT-01), financial risk is on the provider.

## Sources

- online-shop.md; billing README; T-275 (shop payment), installment provider rules

## Done

- [ ] Installment initialization at checkout; limit check; standard receipt
- [ ] Provider payment status updates (in log with T-4404)
- [ ] Cancellation/refund (T-4470) works with installments (test)

## Risks

- [ ] **Financial liabilities**: variable amount not confirmed by provider → "wait for confirmation" block

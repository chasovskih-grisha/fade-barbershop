---
id: T-5215
title: "Transparent Time-Based Price Rules (Slow-Hour and Seasonal)"
status: todo
sp: 5
priority: low
category: pricing, backend
phase: 21
milestone: M4
source: "T-5004, T-6003 (surge pricing), T-024 (catalogue prices)"
---
# T-5215 · Transparent Time-Based Price Rules (Slow-Hour and Seasonal)

- **Stage**: M4 (phase 21) · **Tags**: pricing, backend · **Complexity**: middle · **Depends on**: T-5004
- **StoryPoints**: 5

## What

A narrow, honest slice of price variation on top of the existing catalogue price mechanism: named rules such as "Tue–Thu before 12:00 −10%" or "January 'new year' −15% on cuts", shown as a labelled price line in the booking flow and the receipt, editable by an admin, and never applied without the client seeing the breakdown.

## Why

Surge pricing tasks (T-5004, T-6003) cover the algorithmic end; what is missing is the boring, predictable version a shop will actually switch on: fill dead hours and slow months with a discount the client can see and understand. It is the cheapest revenue lever available and needs no new pricing engine — only explicit rules on top of ADR 0006.

## Sources

- T-5004 (surge pacing), T-6003 (yield optimisation), T-024/ADR 0006 (price mechanism)
- DSC-001 (applied discounts)

## Done

- [ ] Named rule: service scope, day/time window, date range, percentage, priority
- [ ] Rules resolved server-side through the existing discount mechanism, never in the client
- [ ] Booking flow and receipt show the rule name and the resulting price line
- [ ] Overlapping rules resolve by explicit priority, deterministically
- [ ] Admin preview: "what would this rule change today?" before enabling

## Risks

- [ ] **Price confusion**: several rules on one service can produce an incomprehensible price; cap stacking and always show the breakdown
- [ ] **Promise drift**: a rule change must not alter already-confirmed visits; prices lock at confirmation
- [ ] **Discount abuse**: promotional rules need a budget cap and an end date, otherwise they quietly become the price

## Implementation plan

- [ ] `apps/api/src/catalog/domain/price-rule.ts` — rule value object with window, scope, priority and resolution order.
- [ ] `apps/api/src/catalog/application/resolve-price.use-case.ts` — resolve final price through rules then existing discounts.
- [ ] `apps/api/src/catalog/application/resolve-price.spec.ts` — tests: deterministic priority, stacking cap, confirmed visit unaffected, window boundaries.
- [ ] `apps/admin/src/app/catalog/price-rules/` — rule editor with preview.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/catalog/application/resolve-price.spec.ts`
- Manual: a rule enabled after a visit is confirmed does not change that visit's price

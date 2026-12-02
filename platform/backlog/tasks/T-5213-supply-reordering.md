---
id: T-5213
title: "Consumable Reorder Suggestions from Visit Volume"
status: todo
sp: 5
priority: low
category: shop, backend
phase: 27
milestone: M5
source: "T-5106 (inventory tracking), shop-lite docs"
---
# T-5213 · Consumable Reorder Suggestions from Visit Volume

- **Stage**: M5 (phase 27) · **Tags**: shop, backend · **Complexity**: middle · **Depends on**: T-5106
- **StoryPoints**: 5

## What

Turn visit volume into purchase advice: consumption norms per service (blades per fade, towels per visit, sanitizer per day), projected need for the next two weeks from the booked calendar, and a reorder suggestion list the manager confirms. Supplier ordering stays a manual, exported step — no automatic purchase orders in the first slice.

## Why

Consumables run out at the worst possible moment (Saturday, mid-shift) and are reordered by panic rather than by forecast. A projected list keyed to the actual booked calendar is cheap to produce once inventory exists (T-5106) and prevents both stockouts and over-buying.

## Sources

- T-5106 (inventory tracking), M5 shop-lite docs
- Consumption norms from catalogue services

## Done

- [ ] Consumption norm per consumable per service defined as editable reference data
- [ ] Two-week projected need computed from the booked calendar plus recent actuals
- [ ] Suggestion list with quantities and reason ("14 fades booked → 2 packs of blades")
- [ ] Manager confirms or edits before anything is exported; no automatic ordering
- [ ] Export as CSV for the supplier

## Risks

- [ ] **False precision**: norms are estimates; label the list as a suggestion and never auto-order
- [ ] **Calendar volatility**: cancellations change the projection daily; recompute, do not freeze
- [ ] **Scope**: supplier integrations are explicitly out of scope here (separate task, separate contracts)

## Implementation plan

- [ ] `apps/api/src/shop/domain/consumption-norm.ts` — norm value object per (consumable, service).
- [ ] `apps/api/src/shop/application/project-consumables.use-case.ts` — projection from booked calendar + actuals.
- [ ] `apps/api/src/shop/application/project-consumables.spec.ts` — tests: empty calendar, cancellation reduces projection, manual override respected.
- [ ] `apps/admin/src/app/shop/reorder/` — suggestion list with confirm step and CSV export.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/project-consumables.spec.ts`
- Manual: cancelling a booked day lowers the projection on the next recompute

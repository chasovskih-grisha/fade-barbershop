# T-4725a · Specify the usual location and barber

- **Stage**: M1 (phase 3) · **Tags**: frontend, ux · **Complexity**: junior · **Depends on**: T-4725
- **StoryPoints**: 2

## What

Add the two fields to `docs/web-cabinet-screens.md` §2 and point `docs/client-screens.md` §5 at them.

- Optional location id, optional barber id, from the bookable catalog.
- Empty is a real value. The UI does not default it to the first option.
- «Більше не доступно» when the id no longer resolves. The client can clear it.
- Changing the fields does not reschedule a visit.
- The booking flow is unchanged in this task.

## Why

Without the empty rule, the first shop in the list becomes everyone's usual chair.

## Sources

- T-4725
- `docs/web-cabinet-screens.md` §2
- `docs/client-screens.md` §5

## Done

- [x] §2 states empty, unavailable, and the booking boundary
- [x] §5 points at §2
- [x] `pnpm docs:validate` reports no new error from these files

## Risks

- [ ] **A booking change hidden in the spec.** The paragraph says the booking steps stay as they are

## Re-verified at 91202f68

The spec is delivered: review commit `92199659` adds only `docs/` files, so `filesCoveringReview`
returns zero owned product files and `qaTask` (test required from the review diff) cannot accept it.
Its three `Done` boxes are ticked. The code children are T-4725b (web) and T-4725c (app). Needs a
`split` parent or a code child that carries the gate, not new work here.

## Implementation plan

- `apps/web/src/app/account/AccountUsualChairCard.tsx` — card for the usual location and barber fields.
- `apps/web/src/app/account/use-usual-chair.ts` — hook that reads the stored usual chair and keeps empty as a real value.
- `apps/web/src/app/account/usual-chair.test.tsx` — test extended with the empty default and the unavailable-id case.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/usual-chair.test.tsx`

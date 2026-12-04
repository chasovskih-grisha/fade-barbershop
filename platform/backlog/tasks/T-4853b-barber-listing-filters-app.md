# T-4853b · Slice: working specialty chips in the app

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux · **Complexity**: junior · **Depends on**: T-4853, T-4866
- **StoryPoints**: 3

## What

The app directory uses the same chip rule on the cards T-4866 renders.



## Implementation plan

- `apps/web/src/app/barbers/barbers-filter.ts` — Chips come from the payload specialties.
- `apps/admin/src/app/settings/staff-roles/staff-filters.tsx` — A list with no specialties has no chip row.
- `apps/mobile/src/app/(client)/barbers/barber-studio-filter.tsx` — A test covers one specialty and the empty case.
- `apps/web/src/app/barbers/__tests__/barber-find-filter.test.ts` — Proves: Chips come from the payload specialties.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/barbers/__tests__/barber-find-filter.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/barbers/__tests__/barber-find-filter.test.ts` exit 0

## Why

The phone list will otherwise ship the decorative pills next.

## Sources

- T-4853
- T-4866

## Done

- [ ] Chips come from the payload specialties
- [ ] A list with no specialties has no chip row
- [ ] A test covers one specialty and the empty case

## Risks

- [ ] **Horizontal chip scroll stealing the vertical list.** Chips wrap

## Out of scope

- The website chips (T-4853a)

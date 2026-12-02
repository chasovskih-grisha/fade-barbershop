# T-4853a · Slice: working specialty chips on the website

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux, a11y · **Complexity**: middle · **Depends on**: T-4853
- **StoryPoints**: 5

## What

Replace the span pills with buttons. The set is «Усі» plus the distinct specialty strings on the loaded barbers. One is pressed. The grid shows the matching cards.

## Why

The current pills are the bug.

## Sources

- T-4853
- `apps/web/src/app/barbers/page.tsx`

## Done

- [x] Each chip is a button
- [x] A specialty chip leaves only barbers who have that specialty
- [x] «Усі» restores the full list
- [x] Rank labels are gone
- [x] A test covers filter, restore, and a list with no specialties

## Risks

- [ ] **A chip longer than the row.** Chips wrap. The page does not scroll sideways at 320px

## Implementation plan

Paths:

- `apps/web/src/app/barbers/BarbersClient.tsx`
- `apps/web/src/app/barbers/BarbersHeader.tsx`
- `apps/web/src/app/barbers/BarberStudioSection.tsx`
- `apps/web/src/app/barbers/barbers-filter.ts`
- `apps/web/src/app/barbers/__tests__/barber-specialty-chips.test.tsx`
- `apps/web/src/app/barbers/__tests__/barber-find-filter.test.ts`

Checks:

- pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/barbers/__tests__/barber-specialty-chips.test.tsx" "$PWD/apps/web/src/app/barbers/__tests__/barber-find-filter.test.ts"

## Out of scope

- The app chips (T-4853b)

## QA

- `pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/barbers/__tests__/barber-specialty-chips.test.tsx" "$PWD/apps/web/src/app/barbers/__tests__/barber-find-filter.test.ts"` exit 0

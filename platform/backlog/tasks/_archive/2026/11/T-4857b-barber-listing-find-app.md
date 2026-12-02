# T-4857b · Slice: find a barber in the app

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux · **Complexity**: junior · **Depends on**: T-4857, T-4866
- **StoryPoints**: 3

## What

The app directory gets the same name field. No match is one sentence, not an empty screen.

## Why

The phone list has the same problem once it exists.

## Sources

- T-4857
- T-4866

## Done

- [ ] The field narrows barber cards only
- [ ] No match is a sentence
- [ ] A test covers a hit, a miss, and a cleared query

## Risks

- [ ] **The field covering the first card.** It is one row, and the list scrolls under it

## Out of scope

- The website field (T-4857a)

## Implementation plan

Paths:
- apps/mobile/src/app/(client)/barbers/filter-rosters-by-name.ts
- apps/mobile/src/app/(client)/barbers/barber-name-filter.test.tsx

Checks:
- pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/barbers/barber-name-filter.test.tsx"

## QA

- `pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/barbers/barber-name-filter.test.tsx"` exit 0

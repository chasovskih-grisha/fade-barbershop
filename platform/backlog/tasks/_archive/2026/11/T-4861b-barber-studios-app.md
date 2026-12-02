# T-4861b · Slice: studios on the app barber screen

- **Stage**: M5 (phase 30) · **Tags**: mobile, ux · **Complexity**: middle · **Depends on**: T-4861, T-4867
- **StoryPoints**: 5

## What

The app barber screen lists the same studios. A row opens the app studio screen from T-4844 when that route exists. It does not invent a second location screen.

## Why

The phone guest needs the same place names.

## Sources

- T-4861
- T-4844
- T-4867

## Done

- [x] The studios match the assignments
- [x] A row opens the existing studio route with that code
- [x] No assignment omits the section

## Risks

- [x] **The studio screen is not on this branch yet.** The row shows the name and becomes a control when T-4844’s route is present. It does not navigate to a missing path

## Out of scope

- The website links (T-4861a)

## Implementation plan

Paths:
- apps/mobile/src/app/(client)/barbers/[slug]/barber-studios.tsx
- apps/mobile/src/lib/api/studio-roster.ts
- apps/mobile/src/app/(client)/barbers/[slug]/barber-studios.test.tsx
- apps/mobile/src/lib/api/studio-roster.test.ts

Checks:
- pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/barbers/[slug]/barber-studios.test.tsx" "$PWD/apps/mobile/src/lib/api/studio-roster.test.ts"

## QA

- `pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/barbers/[slug]/barber-studios.test.tsx" "$PWD/apps/mobile/src/lib/api/studio-roster.test.ts"` exit 0

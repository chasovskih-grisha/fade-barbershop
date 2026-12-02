# T-4734c · Visit count on the app profile

- **Stage**: M1 (phase 3) · **Tags**: mobile, ux · **Complexity**: junior · **Depends on**: T-4734a
- **StoryPoints**: 3

## What

Show the same line under the name on the app profile, from the past visits that screen can already load. Zero and error match slice a.

## Why

The app profile otherwise shows settings and not the history behind them.

## Sources

- T-4734a
- `apps/mobile/src/app/(client)/account/profile/index.tsx`
- `apps/mobile/src/app/(client)/account/appointments/page.tsx`

## Implementation plan

Paths:

- `apps/mobile/src/app/(client)/account/profile/index.tsx`
- `apps/mobile/src/app/(client)/account/profile/profile-styles.ts`
- `apps/mobile/src/app/(client)/account/profile/use-visit-count.ts`
- `apps/mobile/src/app/(client)/account/profile/visit-count.ts`
- `apps/mobile/src/app/(client)/account/profile/visit-count-line.test.tsx`
- `apps/mobile/src/app/(client)/account/profile/visit-count.test.ts`

Checks:

- pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/account/profile/visit-count-line.test.tsx" "$PWD/apps/mobile/src/app/(client)/account/profile/visit-count.test.ts"

## Done

- [ ] The line matches the app's past visits
- [ ] A failed load hides it

## Risks

- [ ] **Listing the visits under the name.** The line is the count. The list stays on the visits screen

## QA

- `pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/account/profile/visit-count-line.test.tsx" "$PWD/apps/mobile/src/app/(client)/account/profile/visit-count.test.ts"` exit 0

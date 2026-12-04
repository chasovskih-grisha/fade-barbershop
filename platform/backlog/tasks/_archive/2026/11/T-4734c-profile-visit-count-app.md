# T-4734c · Visit count on the app profile

- **Stage**: M1 (phase 3) · **Tags**: mobile, ux · **Complexity**: junior · **Depends on**: T-4734a
- **StoryPoints**: 3

## What

Show the same line under the name on the app profile, from the past visits that screen can already load. Zero and error match slice a.



## Implementation plan

- `apps/mobile/src/app/(client)/account/profile/index.tsx` — The line matches the app's past visits.
- `apps/mobile/src/app/(client)/account/appointments/page.tsx` — A failed load hides it.
- `apps/mobile/src/app/(client)/account/profile/index.test.tsx` — Proves: The line matches the app's past visits.

Checks:
- `pnpm --filter @fade/mobile exec jest "apps/mobile/src/app/(client)/account/profile/index.test.tsx"`

## QA

- `pnpm --filter @fade/mobile exec jest "apps/mobile/src/app/(client)/account/profile/index.test.tsx"` exit 0

## Why

The app profile otherwise shows settings and not the history behind them.

## Sources

- T-4734a
- `apps/mobile/src/app/(client)/account/profile/index.tsx`
- `apps/mobile/src/app/(client)/account/appointments/page.tsx`

## Done

- [ ] The line matches the app's past visits
- [ ] A failed load hides it

## Risks

- [ ] **Listing the visits under the name.** The line is the count. The list stays on the visits screen

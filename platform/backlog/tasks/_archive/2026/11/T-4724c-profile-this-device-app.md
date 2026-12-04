# T-4724c · Device row on the app profile

- **Stage**: M1 (phase 3) · **Tags**: mobile, ux · **Complexity**: junior · **Depends on**: T-4724a
- **StoryPoints**: 3

## What

Add the same row to the app profile. The link opens `(client)/account/devices`. Count and error behave as in slice a.



## Implementation plan

- `apps/mobile/src/app/(client)/account/profile/index.tsx` — The row opens the existing devices screen.
- `apps/mobile/src/app/(client)/account/devices/page.tsx` — It does not render the device list inline.
- `apps/mobile/src/app/(client)/account/profile/index.test.tsx` — Proves: The row opens the existing devices screen.

Checks:
- `pnpm --filter @fade/mobile exec jest "apps/mobile/src/app/(client)/account/profile/index.test.tsx"`

## QA

- `pnpm --filter @fade/mobile exec jest "apps/mobile/src/app/(client)/account/profile/index.test.tsx"` exit 0

## Why

The app devices screen exists and the profile does not point at it.

## Sources

- T-4724a
- `apps/mobile/src/app/(client)/account/profile/index.tsx`
- `apps/mobile/src/app/(client)/account/devices/page.tsx`

## Done

- [x] The row opens the existing devices screen
- [x] It does not render the device list inline

## Risks

- [x] **A new devices route.** Use the screen that is already in the tree

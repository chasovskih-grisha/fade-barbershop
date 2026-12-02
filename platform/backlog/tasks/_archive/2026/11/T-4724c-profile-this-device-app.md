# T-4724c · Device row on the app profile

- **Stage**: M1 (phase 3) · **Tags**: mobile, ux · **Complexity**: junior · **Depends on**: T-4724a
- **StoryPoints**: 3

## What

Add the same row to the app profile. The link opens `(client)/account/devices`. Count and error behave as in slice a.

## Why

The app devices screen exists and the profile does not point at it.

## Sources

- T-4724a
- `apps/mobile/src/app/(client)/account/profile/index.tsx`
- `apps/mobile/src/app/(client)/account/devices/page.tsx`

## Implementation plan

Paths:

- `apps/mobile/src/app/(client)/account/profile/index.tsx`
- `apps/mobile/src/app/(client)/account/profile/profile-styles.ts`
- `apps/mobile/src/app/(client)/account/profile/this-device-row.tsx`
- `apps/mobile/src/app/(client)/account/profile/this-device.ts`
- `apps/mobile/src/app/(client)/account/profile/use-this-device.ts`
- `apps/mobile/src/app/(client)/account/profile/index.test.tsx`
- `apps/mobile/src/app/(client)/account/profile/this-device-row.test.tsx`

Checks:

- pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/account/profile/index.test.tsx" "$PWD/apps/mobile/src/app/(client)/account/profile/this-device-row.test.tsx"

## Done

- [x] The row opens the existing devices screen
- [x] It does not render the device list inline

## Risks

- [x] **A new devices route.** Use the screen that is already in the tree

## QA

- `pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/account/profile/index.test.tsx" "$PWD/apps/mobile/src/app/(client)/account/profile/this-device-row.test.tsx"` exit 0

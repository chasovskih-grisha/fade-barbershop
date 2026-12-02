# T-4732c · Visits and devices from the app profile

- **Stage**: M1 (phase 3) · **Tags**: mobile, ux · **Complexity**: middle · **Depends on**: T-4732a
- **StoryPoints**: 5

## What

Add «Мої візити» and «Пристрої» to the app profile. They open the existing screens. There is no «Реферали» row.

## Why

Those two screens are in the tree and unreachable from the profile.

## Sources

- T-4732a
- `apps/mobile/src/app/(client)/account/profile/index.tsx`

## Implementation plan

Paths:

- `apps/mobile/src/app/(client)/account/profile/index.tsx`
- `apps/mobile/src/app/(client)/account/profile/profile-doors.tsx`
- `apps/mobile/src/app/(client)/account/profile/profile-doors.test.tsx`

Checks:

- pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/account/profile/profile-doors.test.tsx"

## Done

- [ ] Each row opens the existing screen
- [ ] Referrals is not on the profile

## Risks

- [ ] **A tab bar.** Rows on the profile, not a new navigator

## QA

- `pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/account/profile/profile-doors.test.tsx"` exit 0

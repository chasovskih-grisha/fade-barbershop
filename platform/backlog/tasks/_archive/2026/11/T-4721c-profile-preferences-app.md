# T-4721c · Preference note on the app profile

- **Stage**: M1 (phase 3) · **Tags**: mobile, ux · **Complexity**: middle · **Depends on**: T-4721a
- **StoryPoints**: 5

## What

Add the same note to the app profile. Load and save `PATCH /identity/profile/preferences`. The hint and the limit message match slice a. A note saved on the site appears here on the next open.



## Implementation plan

- `apps/mobile/src/app/(client)/account/profile/index.tsx` — The app shows the stored note and the hint.
- `apps/mobile/src/app/(client)/account/profile/index.test.tsx` — Proves: The app shows the stored note and the hint.

Checks:
- `pnpm --filter @fade/mobile exec jest "apps/mobile/src/app/(client)/account/profile/index.test.tsx"`

## QA

- `pnpm --filter @fade/mobile exec jest "apps/mobile/src/app/(client)/account/profile/index.test.tsx"` exit 0

## Why

The barber reads one note. The app never writes it.

## Sources

- T-4721a
- `apps/mobile/src/app/(client)/account/profile/index.tsx`

## Done

- [x] The app shows the stored note and the hint
- [x] Over the limit, it does not send
- [x] A site save is visible in the app

## Risks

- [ ] **Tags.** The control is a multiline note, matching the site textarea

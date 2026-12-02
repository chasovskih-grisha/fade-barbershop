# T-4721c · Preference note on the app profile

- **Stage**: M1 (phase 3) · **Tags**: mobile, ux · **Complexity**: middle · **Depends on**: T-4721a
- **StoryPoints**: 5

## What

Add the same note to the app profile. Load and save `PATCH /identity/profile/preferences`. The hint and the limit message match slice a. A note saved on the site appears here on the next open.

## Why

The barber reads one note. The app never writes it.

## Sources

- T-4721a
- `apps/mobile/src/app/(client)/account/profile/index.tsx`

## Implementation plan

Paths:

- `apps/mobile/src/app/(client)/account/profile/index.tsx`
- `apps/mobile/src/app/(client)/account/profile/note-card.tsx`
- `apps/mobile/src/app/(client)/account/profile/note.ts`
- `apps/mobile/src/app/(client)/account/profile/use-note-draft.ts`
- `apps/mobile/src/lib/api/identity.ts`
- `apps/mobile/src/app/(client)/account/profile/note-card.test.tsx`
- `apps/mobile/src/app/(client)/account/profile/note.test.ts`

Checks:

- pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/account/profile/note-card.test.tsx" "$PWD/apps/mobile/src/app/(client)/account/profile/note.test.ts"

## Done

- [x] The app shows the stored note and the hint
- [x] Over the limit, it does not send
- [x] A site save is visible in the app

## Risks

- [ ] **Tags.** The control is a multiline note, matching the site textarea

## QA

- `pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/account/profile/note-card.test.tsx" "$PWD/apps/mobile/src/app/(client)/account/profile/note.test.ts"` exit 0

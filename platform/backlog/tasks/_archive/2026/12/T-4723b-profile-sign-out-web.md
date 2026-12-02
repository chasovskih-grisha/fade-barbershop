# T-4723b · One sign-out in the website cabinet

- **Stage**: M1 (phase 3) · **Tags**: frontend, ux · **Complexity**: junior · **Depends on**: T-4723a
- **StoryPoints**: 3

## What

Remove the «Вийти» button from the profile page header. Keep the aside button. It opens the confirm from slice a, then calls the existing `logout`. Cancel closes the confirm and stays on the page.

## Why

The profile header and the aside currently do the same thing with no confirm.

## Sources

- T-4723a
- `apps/web/src/app/account/page.tsx`
- `apps/web/src/app/account/components/AccountShell.tsx`

## Implementation plan

Paths:
- apps/web/src/app/account/components/AccountShell.tsx
- apps/web/src/app/account/page.tsx
- apps/web/src/app/account/__tests__/profile-doors.test.tsx
- apps/web/src/app/account/__tests__/profile-placeholders.test.tsx
- apps/web/src/app/account/__tests__/unsaved-changes.test.tsx
- apps/web/src/app/account/__tests__/usual-chair-on-profile.test.tsx
- apps/web/src/app/account/components/__tests__/AccountShell.test.tsx
- apps/web/src/app/account/preferences-limit.test.tsx
- apps/web/src/app/account/saved-note-quote.test.tsx
- apps/web/src/app/account/this-device.test.tsx
- apps/web/src/app/account/visit-count.test.tsx

Checks:
- pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/account/__tests__/profile-doors.test.tsx" "$PWD/apps/web/src/app/account/__tests__/profile-placeholders.test.tsx" "$PWD/apps/web/src/app/account/__tests__/unsaved-changes.test.tsx" "$PWD/apps/web/src/app/account/__tests__/usual-chair-on-profile.test.tsx" "$PWD/apps/web/src/app/account/components/__tests__/AccountShell.test.tsx" "$PWD/apps/web/src/app/account/preferences-limit.test.tsx" "$PWD/apps/web/src/app/account/saved-note-quote.test.tsx" "$PWD/apps/web/src/app/account/this-device.test.tsx" "$PWD/apps/web/src/app/account/visit-count.test.tsx"

## Done

- [x] The profile page has no «Вийти»
- [x] The aside button confirms, and cancel does not call logout

## Risks

- [x] **A second dialog component.** Use the cabinet's existing dialog pattern if one is already on the visits page. Do not invent a new modal system

## QA

- `pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/account/__tests__/profile-doors.test.tsx" "$PWD/apps/web/src/app/account/__tests__/profile-placeholders.test.tsx" "$PWD/apps/web/src/app/account/__tests__/unsaved-changes.test.tsx" "$PWD/apps/web/src/app/account/__tests__/usual-chair-on-profile.test.tsx" "$PWD/apps/web/src/app/account/components/__tests__/AccountShell.test.tsx" "$PWD/apps/web/src/app/account/preferences-limit.test.tsx" "$PWD/apps/web/src/app/account/saved-note-quote.test.tsx" "$PWD/apps/web/src/app/account/this-device.test.tsx" "$PWD/apps/web/src/app/account/visit-count.test.tsx"` exit 0

# T-4726b · Missing-name prompt on the website

- **Stage**: M1 (phase 3) · **Tags**: frontend, ux · **Complexity**: junior · **Depends on**: T-4726a, T-4719b
- **StoryPoints**: 3

## What

When `user.name` is empty, render «Як до вас звертатись?» above the name field on the website profile. Do not render it when a name is stored. Do not put «Клієнт» into the field.

## Why

The field is already on the page. Nothing tells a nameless client that it matters.

## Sources

- T-4726a
- `apps/web/src/app/account/AccountProfileCard.tsx`

## Done

- [ ] Empty name shows the prompt
- [ ] A stored name does not
- [ ] The field value is empty, not «Клієнт»

## Risks

- [ ] **Blocking the aside.** Visits and devices stay reachable

## Implementation plan

Paths:
- apps/web/src/app/account/AccountProfileCard.tsx
- apps/web/src/app/account/page.tsx
- apps/web/src/app/account/__tests__/profile-doors.test.tsx
- apps/web/src/app/account/__tests__/profile-placeholders.test.tsx
- apps/web/src/app/account/__tests__/unsaved-changes.test.tsx
- apps/web/src/app/account/__tests__/usual-chair-on-profile.test.tsx
- apps/web/src/app/account/phone-change.test.tsx
- apps/web/src/app/account/preferences-limit.test.tsx
- apps/web/src/app/account/saved-note-quote.test.tsx
- apps/web/src/app/account/this-device.test.tsx
- apps/web/src/app/account/visit-count.test.tsx

Checks:
- pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/account/__tests__/profile-doors.test.tsx" "$PWD/apps/web/src/app/account/__tests__/profile-placeholders.test.tsx" "$PWD/apps/web/src/app/account/__tests__/unsaved-changes.test.tsx" "$PWD/apps/web/src/app/account/__tests__/usual-chair-on-profile.test.tsx" "$PWD/apps/web/src/app/account/phone-change.test.tsx" "$PWD/apps/web/src/app/account/preferences-limit.test.tsx" "$PWD/apps/web/src/app/account/saved-note-quote.test.tsx" "$PWD/apps/web/src/app/account/this-device.test.tsx" "$PWD/apps/web/src/app/account/visit-count.test.tsx"

## QA

- `pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/account/__tests__/profile-doors.test.tsx" "$PWD/apps/web/src/app/account/__tests__/profile-placeholders.test.tsx" "$PWD/apps/web/src/app/account/__tests__/unsaved-changes.test.tsx" "$PWD/apps/web/src/app/account/__tests__/usual-chair-on-profile.test.tsx" "$PWD/apps/web/src/app/account/phone-change.test.tsx" "$PWD/apps/web/src/app/account/preferences-limit.test.tsx" "$PWD/apps/web/src/app/account/saved-note-quote.test.tsx" "$PWD/apps/web/src/app/account/this-device.test.tsx" "$PWD/apps/web/src/app/account/visit-count.test.tsx"` exit 0

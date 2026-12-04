# T-4848b · Slice: names on the app location card and studio screen

- **Stage**: M5 (phase 30) · **Tags**: mobile, a11y · **Complexity**: junior · **Depends on**: T-4848, T-4843, T-4844
- **StoryPoints**: 3

## What

The home card’s accessible name is the studio name plus the city when the city is shown. The studio screen’s back control, book control, and share control each have a name that includes the studio name when the screen has more than one action.



## Implementation plan

- `apps/mobile/src/app/(client)/locations/[code]/page.tsx` — back, book and share controls carry the studio name when there is more than one action.
- `apps/mobile/src/app/index-home.tsx` — home card name is studio name plus city when the city is shown.
- `apps/mobile/src/app/(client)/locations/[code]/studio-control-names.test.tsx` — Proves: The card name includes the studio name.

Checks:
- `pnpm --filter @fade/mobile exec jest apps/mobile/src/app/(client)/locations/[code]/studio-control-names.test.tsx`

## QA

- `pnpm --filter @fade/mobile exec jest apps/mobile/src/app/(client)/locations/[code]/studio-control-names.test.tsx` exit 0

## Why

A row of identical «Записатися» buttons in the tree does not say which studio.

## Sources

- T-4848
- T-4843
- T-4844

## Done

- [ ] The card name includes the studio name
- [ ] Book and share names include the studio name
- [ ] A test reads the names

## Risks

- [ ] **A name longer than the visible label.** The visible label stays short. The accessible name may add the studio

## Out of scope

- The website names (T-4848a)


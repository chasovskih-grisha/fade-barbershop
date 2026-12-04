# T-4828b · Slice: find a studio on the app list

- **Stage**: M5 (phase 30) · **Tags**: mobile, ux · **Complexity**: junior · **Depends on**: T-4828, T-4843
- **StoryPoints**: 3

## What

The app location list gets the same name-or-street filter as the website. It filters the cards T-4843 renders. No match is one sentence and a clear control. It does not replace the services block.



## Implementation plan

- `apps/mobile/src/app/index-home.tsx` — The filter narrows location cards and leaves the services block alone.
- `apps/mobile/src/app/index-home.states.test.tsx` — Proves: The filter narrows location cards and leaves the services block alone.

Checks:
- `pnpm --filter @fade/mobile exec jest apps/mobile/src/app/index-home.states.test.tsx`

## QA

- `pnpm --filter @fade/mobile exec jest apps/mobile/src/app/index-home.states.test.tsx` exit 0

## Why

The home list will grow past one city, and the rows are not searchable.

## Sources

- T-4828
- `apps/mobile/src/app/index-home.tsx`

## Done

- [x] The filter narrows location cards and leaves the services block alone
- [x] No match is a sentence, not an empty screen
- [x] A test covers a hit, a miss, and a cleared query

## Risks

- [ ] **The filter covering the cards on a small phone.** The field is one row, and the cards scroll under it

## Out of scope

- The website field (T-4828a)

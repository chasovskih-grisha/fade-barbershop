# T-4839b · Slice: an inactive studio in the app

- **Stage**: M5 (phase 30) · **Tags**: mobile, ux · **Complexity**: junior · **Depends on**: T-4839, T-4844
- **StoryPoints**: 3

## What

If the app opens a code with `active: false`, the screen shows the studio name, says it is not taking bookings, and returns to the list. It has no book control. An inactive studio is not offered as a card on the home list.

## Why

A deep link can outlive a studio. The home list should not be the way to reach a closed one.

## Sources

- T-4839
- T-4844

## Implementation plan

Paths:

- `apps/mobile/src/components/LocationInactive.tsx`
- `apps/mobile/src/app/(client)/locations/[code]/page.tsx`
- `apps/mobile/src/app/location-city-groups.tsx`
- `apps/mobile/src/components/LocationInactive.test.tsx`
- `apps/mobile/src/app/(client)/locations/[code]/page-inactive.test.tsx`
- `apps/mobile/src/app/location-city-groups.test.tsx`

Checks:

- pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/components/LocationInactive.test.tsx" "$PWD/apps/mobile/src/app/(client)/locations/[code]/page-inactive.test.tsx" "$PWD/apps/mobile/src/app/location-city-groups.test.tsx"

## Done

- [x] The home list does not render `active: false`
- [x] A direct open of an inactive code shows the explanation and a back control
- [x] That screen has no book control

## Risks

- [x] **The list endpoint already filters inactive studios.** The direct-open case still handles `active: false` on the detail payload

## Out of scope

- The website page (T-4839a)

## Implementation notes

- apps/mobile/src/app/(client)/locations/[code]/location-screen-states.tsx
- apps/mobile/src/app/(client)/locations/[code]/page-inactive.test.tsx
- apps/mobile/src/app/location-city-groups.test.tsx
- apps/mobile/src/components/LocationInactive.test.tsx
- apps/mobile/src/components/LocationInactive.tsx

## QA

- `pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/components/LocationInactive.test.tsx" "$PWD/apps/mobile/src/app/(client)/locations/[code]/page-inactive.test.tsx" "$PWD/apps/mobile/src/app/location-city-groups.test.tsx"` exit 0

# T-4837b · Slice: this studio’s prices on the app studio screen

- **Stage**: M5 (phase 30) · **Tags**: mobile, ux · **Complexity**: middle · **Depends on**: T-4837, T-4844
- **StoryPoints**: 5

## What

The app studio screen lists the services and prices for that studio’s id. It does not reuse the home list, which is not scoped to one studio (T-4849).

## Why

The home list and the studio list answer different questions.

## Sources

- T-4837
- T-4844
- `apps/mobile/src/lib/api/catalog.ts`

## Implementation plan

Paths:

- `apps/mobile/src/lib/api/catalog.ts`
- `apps/mobile/src/components/LocationPrices.tsx`
- `apps/mobile/src/app/(client)/locations/[code]/page.tsx`
- `apps/mobile/src/components/LocationPrices.test.tsx`
- `apps/mobile/src/app/(client)/locations/[code]/page-prices.test.tsx`

Checks:

- pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/components/LocationPrices.test.tsx" "$PWD/apps/mobile/src/app/(client)/locations/[code]/page-prices.test.tsx"

## Done

- [x] The request is scoped with this studio’s id
- [x] Rows show name, duration, and price
- [x] An empty catalog omits the section

## Risks

- [x] **Showing the home payload again.** The home services stay where they are. This section fetches for the open studio

## Out of scope

- The website prices (T-4837a)
- Reworking the home service list (T-4849)

## Implementation notes

- apps/mobile/src/app/(client)/locations/[code]/page-prices.test.tsx
- apps/mobile/src/components/LocationPrices.test.tsx
- apps/mobile/src/components/LocationPrices.tsx
- apps/mobile/src/lib/api/catalog.ts

## QA

- `pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/components/LocationPrices.test.tsx" "$PWD/apps/mobile/src/app/(client)/locations/[code]/page-prices.test.tsx"` exit 0

# T-4837a · Slice: this studio’s prices on the website

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux · **Complexity**: middle · **Depends on**: T-4837
- **StoryPoints**: 5

## What

Render the prices region on `/locations/{code}` from the public services call for this location’s id. The row is name, duration, price. It does not start a booking by itself.

## Why

The page that names the studio is the page that should name the price.

## Sources

- T-4837
- `apps/web/src/lib/api/catalog.ts`

## Implementation plan

Paths:

- `apps/web/src/lib/api/location-prices.ts`
- `apps/web/src/app/locations/[code]/LocationPrices.tsx`
- `apps/web/src/app/locations/[code]/LocationDetail.tsx`
- `apps/web/src/app/locations/[code]/page.tsx`
- `apps/web/src/app/locations/[code]/__tests__/prices.test.tsx`

Checks:

- pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/locations/[code]/__tests__/prices.test.tsx"

## Done

- [x] The request carries this location’s id
- [x] Each row shows name, duration, and the returned price
- [x] An empty list omits the heading
- [x] A test uses two prices and asserts both, and asserts no row when the list is empty

## Risks

- [x] **The call using the first active location.** `catalog.ts` has a helper that picks the first location. This region does not use that helper

## Out of scope

- The app prices (T-4837b)

## Implementation notes

- apps/web/src/app/locations/[code]/LocationDetail.tsx
- apps/web/src/app/locations/[code]/LocationPrices.tsx
- apps/web/src/app/locations/[code]/__tests__/prices.test.tsx
- apps/web/src/app/locations/[code]/page.tsx
- apps/web/src/lib/api/location-prices.ts

## QA

- `pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/locations/[code]/__tests__/prices.test.tsx"` exit 0

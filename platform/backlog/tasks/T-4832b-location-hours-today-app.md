# T-4832b · Slice: today’s hours on the app studio screen

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux · **Complexity**: junior · **Depends on**: T-4832, T-4844, T-4850
- **StoryPoints**: 3

## What

The app studio screen shows the same week as the website: today emphasized, six other days, empty copy when hours are missing. The home card shows only today’s line.



## Implementation plan

- `apps/admin/src/app/locations/location-hours-fields.tsx` — The studio screen shows seven days with today marked.
- `apps/admin/src/app/settings/slow-hours/slow-hours-form.tsx` — The home card shows one today line.
- `apps/web/src/lib/api/location-staff.ts` — Empty hours show the same sentence as the website.
- `apps/admin/src/app/locations/page.test.tsx` — Proves: The studio screen shows seven days with today marked.

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/locations/page.test.tsx`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/locations/page.test.tsx` exit 0

## Why

The app payload will have hours and nowhere to put them unless this screen has the region.

## Sources

- T-4832
- T-4844

## Done

- [ ] The studio screen shows seven days with today marked
- [ ] The home card shows one today line
- [ ] Empty hours show the same sentence as the website

## Risks

- [ ] **A second wording.** The empty sentence matches T-4832a

## Out of scope

- The website week (T-4832a)

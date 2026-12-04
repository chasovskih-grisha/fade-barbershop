# T-4725 · A usual location and a usual barber on the profile

- **Stage**: M1 (phase 3) · **Tags**: frontend, ux · **Complexity**: middle · **Depends on**: T-032, T-072
- **StoryPoints**: 12

## What

The profile has no place for the chair the client usually wants. Booking starts from a blank choice every time.

Add two optional fields on both profiles: a location and a barber, chosen from the locations and barbers the booking flow already lists. Empty means no preference. It is not the first row of the catalog. Clearing a field stores empty. Saving does not move a visit that is already booked.

The fields show the chosen names. A location or barber that is no longer bookable shows «Більше не доступно» and can be cleared. It is not silently replaced.



## Implementation plan

- `apps/web/src/app/account/page.tsx` — A choice saved on the site is the choice on the app.
- `apps/mobile/src/app/(client)/account/profile/index.tsx` — Empty stays empty, including when the catalog has rows.
- `apps/mobile/src/app/(client)/account/profile/index.test.tsx` — Proves: A choice saved on the site is the choice on the app.

Checks:
- `pnpm --filter @fade/mobile exec jest "apps/mobile/src/app/(client)/account/profile/index.test.tsx"`

## QA

- `pnpm --filter @fade/mobile exec jest "apps/mobile/src/app/(client)/account/profile/index.test.tsx"` exit 0

## Why

Repeat clients already know the chair. The account, which is where they would set that, cannot remember it.

## Sources

- `docs/web-cabinet-screens.md` §2
- `docs/client-screens.md` §5
- `apps/web/src/app/account/page.tsx`
- `apps/mobile/src/app/(client)/account/profile/index.tsx`

## Done

- [ ] Slices a, b, and c are `done`
- [ ] A choice saved on the site is the choice on the app
- [ ] Empty stays empty, including when the catalog has rows
- [ ] An existing visit does not change when the preference changes

## Risks

- [ ] **Prefilling the booking flow.** Showing the preference on the profile does not change step 0 or step 2 of booking. That would be a later task
- [ ] **A free-text shop name.** The choices are ids from the catalog the booking screens use

## Out of scope

- Booking pin tasks (T-4711, T-4714)
- Admin assignment of a barber
- Moving an existing visit

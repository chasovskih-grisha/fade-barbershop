# T-4725c · Usual chair on the app profile

- **Stage**: M1 (phase 3) · **Tags**: mobile, ux · **Complexity**: middle · **Depends on**: T-4725a
- **StoryPoints**: 5

## What

Add the same two fields to the app profile, with the same empty option, the same stored ids, and the same unavailable state.



## Implementation plan

- `apps/mobile/src/app/(client)/account/profile/index.tsx` — The app shows a choice saved on the site.
- `apps/mobile/src/app/(client)/account/profile/usual-chair-card.tsx` — «Не обрано» and «Більше не доступно» match the site.
- `apps/mobile/src/app/(client)/account/profile/usual-chair-card.test.tsx` — Proves: The app shows a choice saved on the site.

Checks:
- `pnpm --filter @fade/mobile exec jest "apps/mobile/src/app/(client)/account/profile/usual-chair-card.test.tsx"`

## QA

- `pnpm --filter @fade/mobile exec jest "apps/mobile/src/app/(client)/account/profile/usual-chair-card.test.tsx"` exit 0

## Why

A preference that exists only on the site is not the client's preference.

## Sources

- T-4725a
- `apps/mobile/src/app/(client)/account/profile/index.tsx`

## Done

- [x] The app shows a choice saved on the site
- [x] «Не обрано» and «Більше не доступно» match the site

## Risks

- [x] **A private catalog.** Use the location and barber endpoints the app home already calls

## Re-verified at 91202f68

Same dependency as T-4725b: T-4725a is `review` with a docs-only review commit `92199659`, so
`claimBlock` refuses. The app slice is independently implementable once that spec row is resolved.

## Delivered (re-verified 2026-12-02)

`apps/mobile/src/app/(client)/account/profile/usual-chair-card.tsx` renders inside
`ProfileScreen` from `getProfile().usualChair` and saves through the same
`updateProfileUsualChair` PATCH the site uses. `usual-chair.ts` keeps empty as a real value
(`EMPTY_CHOICE_LABEL` = «Не обрано») and flags a vanished id (`UNAVAILABLE_CHOICE_LABEL` =
«Більше не доступно»). Catalog comes from `use-usual-chair-catalog.ts` over the app's own
location/barber endpoints — no private catalog.

Checks: `pnpm --filter @fade/mobile exec jest account/profile/usual-chair-card` → 5/5 pass
(empty default, site choice shown, empty saved empty, late profile response, unavailable id cleared).

# T-4734 · The profile shows how many visits the client has

- **Stage**: M1 (phase 3) · **Tags**: frontend, ux · **Complexity**: middle · **Depends on**: T-032, T-072
- **StoryPoints**: 8

## What

The admin's verified-client card can say how many visits a person has. The client's own profile does not. Under the name, both profiles show «Візитів: N», where N is the count of that client's past visits from the list the visits screen already loads. Zero is «Візитів: 0». It is not hidden.

The line does not list the visits and does not repeat the next-visit card (T-4716). A failed load hides the line. It does not show zero in place of an error.



## Implementation plan

- `apps/web/src/app/account/appointments/useAppointmentsPage.ts` — The count matches the past visits on the visits screen.
- `apps/mobile/src/app/(client)/account/profile/visit-count-line.test.tsx` — Proves: The count matches the past visits on the visits screen.

Checks:
- `pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/account/profile/visit-count-line.test.tsx" "$PWD/apps/mobile/src/app/(client)/account/profile/visit-count.test.ts"`

## QA

- `pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/account/profile/visit-count-line.test.tsx" "$PWD/apps/mobile/src/app/(client)/account/profile/visit-count.test.ts"` exit 0

## Why

The profile is the account summary. A name and a phone with no history makes the account look empty even after years of visits.

## Sources

- `apps/web/src/app/account/appointments/useAppointmentsPage.ts`
- `docs/web-cabinet-screens.md` §2
- `docs/client-screens.md` §5

## Done

- [x] Slices a, b, and c are `done` (b and c archived 2026-11)
- [x] The count matches the past visits on the visits screen
- [x] A failed load hides the line
- [x] The line is not a second visit list

## Risks

- [ ] **A new analytics query.** Count the past visits the cabinet already fetches. T-4580 owns a separate analytics surface
- [ ] **The next visit.** T-4716 is the upcoming card. This line is a count of past visits

## Out of scope

- T-4716
- T-4580
- Loyalty progress (T-142)

## Verification (2026-12-03, status → `review`)

- Web: `useVisitSummary` reads `countPastVisits` from the same `getAppointments` list as the
  visits screen and the next-visit card; `AccountProfileCard` hides the line when `visitCount`
  is `null`. Slices b (`T-4734b`) and c (`T-4734c`) are archived.
- App: `NameCard` renders `formatVisitCount(useVisitCount())`; `useVisitCount` returns `null`
  on a failed load and `countPastVisits` uses the same `completed`/`cancelled` group as the
  visits screen.
- Mobile check: `pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/app/(client)/account/profile/visit-count-line.test.tsx" "$PWD/apps/mobile/src/app/(client)/account/profile/visit-count.test.ts"` → 7/7 pass.
- Web check: the scoped suites cannot resolve `@fade/ui` in this workspace (pre-existing
  environment issue, unrelated to this task); `pnpm docs:validate` has no new error.
- Slice a (`T-4734a`, the spec) is still `review`, so the parent stays `review`, not `done`.

# T-053p · Group booking book.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-053c, T-041
- **StoryPoints**: 5

## What

Group booking for quick-booking:
- Multiple slots selection
- Group booking form
- Same time slots for group
- Different barbers for group
- Group discount calculation
- Group contact info
- Integration with booking context (T-041)

## Implementation plan

- `apps/mobile/src/app/(client)/waitlist/group-booking-card.tsx` — Multiple slots work.
- `apps/web/src/lib/analytics/analytics-booking.ts` — Group form works.
- `apps/admin/src/app/clients/phone-booking-path.ts` — Same time works.
- `apps/web/src/lib/__tests__/analytics-booking.test.ts` — Proves: Multiple slots work.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/analytics-booking.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/analytics-booking.test.ts` exit 0

## Sources

- T-041 (booking flow)
- T-053 (quick-booking context)
- business requirements

## Done

- [ ] Multiple slots work
- [ ] Group form works
- [ ] Same time works
- [ ] Different barbers work
- [ ] Group discount works
- [ ] Contact info works
- [ ] Integration works

## Risks

- [ ] **Complexity**: group booking can be confusing

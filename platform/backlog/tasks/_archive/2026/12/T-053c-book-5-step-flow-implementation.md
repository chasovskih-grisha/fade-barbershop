# T-053c · 5-step flow implementation book.fade.com.ua

- **Stage**: M1 (phase 4) · **Tags**: frontend, core · **Complexity**: middle · **Depends on**: T-053a, T-041
- **StoryPoints**: 5

## What

5-step booking flow for quick-booking:
1. Service selection
2. Barber selection (default "Any")
3. Time slot selection
4. Phone + OTP verification
5. Confirmation

Each step navigation, progress indicator, data persistence across steps.

## Sources

- T-053 (quick-booking context)
- T-041 (booking flow)
- online-shop.md

## Done

- [ ] Service selection works
- [ ] Barber selection works
- [ ] Time slot selection works
- [ ] Phone + OTP works
- [ ] Confirmation works
- [ ] Progress indicator works
- [ ] Navigation works
- [ ] Data persistence works

## Risks

- [ ] **UX complexity**: 5 steps might be too much


## Implementation plan

- `apps/web/src/app/booking/page.tsx` — Booking page component driving the 5-step flow.
- `apps/web/src/app/booking/__tests__/booking-flow.test.tsx` — end-to-end 5-step booking flow test.

Checks:
- `pnpm --filter @fade/web exec jest /Users/grisha/Projects/barbershop/platform/apps/web/src/app/booking/__tests__/booking-flow.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest /Users/grisha/Projects/barbershop/platform/apps/web/src/app/booking/__tests__/booking-flow.test.tsx` exit 0

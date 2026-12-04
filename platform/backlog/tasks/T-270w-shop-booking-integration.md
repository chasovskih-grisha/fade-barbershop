# T-270w · Booking integration shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270d, T-041
- **StoryPoints**: 5

## What

Booking integration for online shop:
- "Book appointment" CTA on product page
- Pre-select service from shop
- Redirect to booking flow (T-041)
- Pass product context to booking
- Post-purchase booking prompt
- Cross-sell opportunities
- Integration with scheduling context

## Implementation plan

- `apps/web/src/app/booking/bookingApi.ts` — CTA works.
- `apps/web/src/app/booking/booking-url.ts` — Pre-selection works.
- `apps/web/src/lib/booking-availability.ts` — Redirect works.
- `apps/web/src/app/booking/__tests__/booking-url.test.ts` — Proves: CTA works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/booking/__tests__/booking-url.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/booking/__tests__/booking-url.test.ts` exit 0

## Sources

- T-041 (booking flow)
- online-shop.md (integration section)
- scheduling README

## Done

- [ ] CTA works
- [ ] Pre-selection works
- [ ] Redirect works
- [ ] Context passing works
- [ ] Post-purchase prompt works
- [ ] Cross-sell works
- [ ] Integration works

## Risks

- [ ] **User flow**: redirect may interrupt the shopping path

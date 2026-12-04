# T-053aw · Deep links book.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, integration · **Complexity**: middle · **Depends on**: T-053c, T-4541
- **StoryPoints**: 5

## What

Deep links для quick-booking:
- Pre-filled service selection via URL
- Pre-filled barber selection via URL
- Pre-filled time slot via URL
- Integration з deep link context (T-4541)
- Link validation
- Invalid link handling
- Analytics tracking

## Implementation plan

- `apps/web/src/lib/calendar-links.ts` — Service pre-fill працює.
- `apps/web/src/app/booking/share/booking-share-links.ts` — Barber pre-fill працює.
- `apps/web/src/app/account/appointments/book-again.ts` — Time slot pre-fill працює.
- `apps/web/src/app/booking/share/__tests__/booking-share-links.test.ts` — Proves: Service pre-fill працює.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/booking/share/__tests__/booking-share-links.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/booking/share/__tests__/booking-share-links.test.ts` exit 0

## Sources

- T-053 (quick-booking context)
- T-4541 (deep links)
- deep linking best practices

## Done

- [x] Service pre-fill працює
- [x] Barber pre-fill працює
- [x] Time slot pre-fill працює
- [x] Integration працює
- [x] Validation працює
- [x] Invalid handling працює
- [x] Analytics tracking працює

## Risks

- [ ] **Broken links**: deep links можуть перестати працювати

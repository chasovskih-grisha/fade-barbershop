# T-053h · Waitlist integration book.fade.com.ua

- **Stage**: M4 (phase 13) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-053c, T-170
- **StoryPoints**: 5

## What

Waitlist integration for quick-booking:
- Empty state for fully booked dates
- "Join waitlist" button
- Waitlist queue position display
- Notification when slot opens
- Waitlist cancellation
- Integration with waitlist context (T-170)
- Queue status updates

## Implementation plan

- `apps/admin/src/app/hooks/use-waitlist-config.ts` — Empty state works.
- `apps/admin/src/app/waitlist/waitlist-card-props.ts` — Join button works.
- `apps/web/src/app/account/appointments/book-again.ts` — Position display works.
- `apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx` — Proves: Empty state works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx` exit 0

## Sources

- T-053 (quick-booking context)
- T-170 (waitlist)
- T-170a (waitlist backend)

## Done

- [ ] Empty state works
- [ ] Join button works
- [ ] Position display works
- [ ] Notification works
- [ ] Cancellation works
- [ ] Integration works
- [ ] Status updates work

## Risks

- [ ] **Fairness**: waitlist queue might be unfair

# T-053s · Voice search book.fade.com.ua

- **Stage**: M6 (phase 40) · **Tags**: frontend, ml · **Complexity**: middle · **Depends on**: T-053c
- **StoryPoints**: 5

## What

Voice search для quick-booking:
- Voice search input button
- Speech recognition (Web Speech API)
- Voice query processing for services
- Voice query processing for barbers
- Voice command support ("book now")
- Accessibility improvement
- Error handling for voice failures

## Implementation plan

- `apps/web/src/app/account/appointments/book-again.ts` — Voice input працює.
- `apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx` — Proves: Voice input працює.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx` exit 0

## Sources

- T-053 (quick-booking context)
- Web Speech API docs
- a11y guidelines

## Done

- [ ] Voice input працює
- [ ] Speech recognition працює
- [ ] Service query processing працює
- [ ] Barber query processing працює
- [ ] Commands працюють
- [ ] Accessibility покращено
- [ ] Error handling працює

## Risks

- [ ] **Browser support**: Web Speech API може не працювати скрізь

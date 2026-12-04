# T-270ba · Customer support integration shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, integration · **Complexity**: middle · **Depends on**: T-270x, T-080
- **StoryPoints**: 5

## What

Customer support integration for online shop:
- Help center link
- Live chat integration
- Contact form
- FAQ section
- Order-related support tickets
- Integration with notifications (T-080)
- Support ticket tracking

## Implementation plan

- `apps/web/src/app/support/SupportFaq.tsx` — Help center works.
- `apps/web/src/app/support/SupportChat.tsx` — Live chat works.
- `apps/web/src/app/support/SupportHero.tsx` — Contact form works.
- `apps/web/src/app/support/__tests__/support.test.tsx` — Proves: Help center works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/support/__tests__/support.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/support/__tests__/support.test.tsx` exit 0

## Sources

- T-080 (notifications context)
- customer support best practices
- ux-guidelines

## Done

- [ ] Help center works
- [ ] Live chat works
- [ ] Contact form works
- [ ] FAQ works
- [ ] Order tickets work
- [ ] Integration works
- [ ] Ticket tracking works

## Risks

- [ ] **Support load**: too many requests can overwhelm support

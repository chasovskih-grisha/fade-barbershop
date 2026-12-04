# T-270ao · Automated emails shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270i, T-4434
- **StoryPoints**: 5

## What

Automated emails for online shop:
- Order confirmation email
- Shipping notification email
- Delivery confirmation email
- Review request email
- Abandoned cart email (T-4479)
- Newsletter subscription
- Email templates management

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Confirmation email works.
- `apps/api/src/notifications/infrastructure/user-emails.ts` — Shipping notification works.
- `apps/api/src/notifications/infrastructure/email-template-tokens.spec.ts` — Proves: Confirmation email works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/notifications/infrastructure/email-template-tokens.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/notifications/infrastructure/email-template-tokens.spec.ts` exit 0

## Sources

- T-4434 (electronic receipts)
- T-4479 (cart abandonment)
- notifications README
- email best practices

## Done

- [ ] Confirmation email works
- [ ] Shipping notification works
- [ ] Delivery confirmation works
- [ ] Review request works
- [ ] Abandoned cart works
- [ ] Newsletter works
- [ ] Templates management works

## Risks

- [ ] **Spam risk**: too many emails may be considered spam

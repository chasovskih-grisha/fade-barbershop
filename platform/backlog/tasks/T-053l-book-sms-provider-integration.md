# T-053l · SMS provider integration book.fade.com.ua

- **Stage**: M1 (phase 4) · **Tags**: backend, integration · **Complexity**: middle · **Depends on**: T-053c, T-080
- **StoryPoints**: 5

## What

SMS provider integration для quick-booking:
- SMS provider selection (Turbosms/AlphaSMS)
- OTP code generation and sending
- SMS delivery tracking
- Rate limiting for SMS
- Failed SMS retry logic
- Integration з notifications context (T-080)
- Cost tracking

## Implementation plan

- `apps/api/src/notifications/application/sms-messages.ts` — Provider selected.
- `apps/api/src/scheduling/application/book-again-intent.ts` — OTP generation працює.
- `apps/api/src/notifications/application/send-sms.use-case.ts` — SMS sending працює.
- `apps/api/src/scheduling/application/book-again-intent.spec.ts` — Proves: Provider selected.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/book-again-intent.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/book-again-intent.spec.ts` exit 0

## Sources

- T-080 (notifications context)
- T-080b (SMS integration)
- notifications README

## Done

- [ ] Provider selected
- [ ] OTP generation працює
- [ ] SMS sending працює
- [ ] Delivery tracking працює
- [ ] Rate limiting працює
- [ ] Retry logic працює
- [ ] Integration працює
- [ ] Cost tracking працює

## Risks

- [ ] **Provider reliability**: SMS provider може бути недоступний

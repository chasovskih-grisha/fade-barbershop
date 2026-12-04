# T-500 · Платіжна інтеграція (25/25)

- **Етап**: M5 (фаза 30) · **Теги**: backend, high-risk, finance · **Складність**: senior · **Залежності**: T-093, T-094
- **StoryPoints**: 25

## Що
Інтегрувати платіжну систему: Stripe/PayPal для онлайн оплати, депозити, повернення. Реалізувати веб-хуки, валідатори, транзакційний лог. Підтримка карток, Apple/Google Pay.

## Навіщо
Критично для доходів. Без оплати немає бізнесу. Депозити зменшують no-show. Повернення — обов'язково для довіри.

## Джерела вимог
- ADR 0024 (платежі)
- `docs/payments.md`

## Залежності
- T-500a (тестування платежів)
- T-500b (UI оплати)

## Implementation plan

- `apps/api/src/payment/infrastructure/payment-gateways.ts` — Carry out the work this task describes.
- `apps/api/src/payment/application/checkbox-fiscal-gateway.ts` — Carry out the work this task describes.
- `apps/api/src/payment/infrastructure/payment-routes.auth.spec.ts` — Proves: Carry out the work this task describes.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/payment/infrastructure/payment-routes.auth.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/payment/infrastructure/payment-routes.auth.spec.ts` exit 0


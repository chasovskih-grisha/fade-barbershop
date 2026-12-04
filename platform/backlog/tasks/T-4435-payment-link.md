# T-4435 · Оплата по посиланню (payment link)

- **Stage**: M2 (phase 5) · **Tags**: backend, payments · **Complexity**: middle · **Depends on**: T-091, T-093
- **StoryPoints**: 5

## What

Генерація платіжного посилання на конкретну суму/запис (з T-093 тип і контекст: запис, магазин, депозит): публічна сторінка оплати без входу на `fade.com.ua`, безпека суми/токена (не замінюється на вході), тайм-аут на посилання, повторний запит у кабінеті.



## Implementation plan

- `apps/api/src/billing/application/generate-payment-link.use-case.ts` — Посилання з підписаною сумою і контекстом; сторінка без авторизації.
- `apps/api/src/payment/payment.module.ts` — Тайм-аут і одноразовість; сума не змінюється клієнтом (тест).
- `apps/api/src/payment/payment.tokens.ts` — Підтвердження оплати повертає на дію (флоу запису/замовлення).
- `apps/api/src/billing/application/refund-payment.spec.ts` — Proves: Посилання з підписаною сумою і контекстом; сторінка без авторизації.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/billing/application/refund-payment.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/billing/application/refund-payment.spec.ts` exit 0

## Why

Клієнт дзвонить «записати, заплатити пізніше» — оператор шле посилання в SMS/месенджер; без лінка доводиться примушувати кабінет/OTP, а for offline-оплат — касового апарату.

## Sources

- billing README; web-screens.md (публічні сторінки); T-092 (оплата), T-093

## Done

- [ ] Посилання з підписаною сумою і контекстом; сторінка без авторизації
- [ ] Тайм-аут і одноразовість; сума не змінюється клієнтом (тест)
- [ ] Підтвердження оплати повертає на дію (флоу запису/замовлення)

## Risks

- [ ] **Аб'юз суми**: стільки, скільки створив оператор; помилкова сума → відміна і повторне посилання, не редагування

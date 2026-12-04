# T-093 · Оплата на місці (POS/готівка)

- **Stage**: M2 (phase 8) · **Tags**: backend · **Complexity**: middle · **Depends on**: T-091, T-045
- **StoryPoints**: 5 · **Slices**: T-093a (API), T-093b (admin card)

## What

PAY-ONS-01…05: «Оплата на місці» на картці візиту адмінки (сума не редагується = `FinalPrice` − депозит), барбер позначає walk-in (гейт фази 15), форма (готівка/POS) → `PaymentCaptured` (Payment #2) → чек Checkbox до `DONE` зі статусом на екрані і «Повторити чек»; ідемпотентність; лог (хто/коли/форма); «Оплати» в адмінці.

## Implementation plan

- `apps/api/src/payment/application/onsite-payment.use-case.ts` — Позначка решти і walk-in працює з чеками → T-093a, T-093b.
- `apps/admin/src/app/bookings/[uuid]/onsite-payment-types.ts` — Ідемпотентність повторного позначення → T-093a.
- `apps/api/src/payment/payment.module.ts` — Ідемпотентність повторного позначення → T-093a.
- `apps/api/src/payment/application/onsite-payment.spec.ts` — Proves: Позначка решти і walk-in працює з чеками → T-093a, T-093b.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/payment/application/onsite-payment.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/payment/application/onsite-payment.spec.ts` exit 0

## Sources

- `PAY-ONS-01…05`; `PAY-ADM-01…08`; `admin-screens.md` §5.2, §14; `barber-screens.md` §1.3

## Done

- [x] Позначка решти і walk-in працює з чеками → T-093a, T-093b
- [x] Ідемпотентність повторного позначення → T-093a

## Risks

- [ ] **POS-залежність**: пристрій недоступний — ручний шлях зафіксований
- [ ] **Чек vs депозит**: не дублювати фіскалізацію


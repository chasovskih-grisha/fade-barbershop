# T-4456 · Погашення сертифіката барбером (скан/баланс)

- **Stage**: M4 (phase 8) · **Tags**: backend, barber-app, finance · **Complexity**: middle · **Depends on**: T-210, T-211, T-4434
- **StoryPoints**: 5

## What

Барбер може погасити сертифікат (T-210) зі свого додатка: показ коду сертифіката або сканування OCR у ридері, перевірка балансу/терміну, списання суми на послугу («сертифікат покриває частину»), відмітка про використання, чек (T-4434) з джерелом «сертифікат». Не відриваючись від крісла.



## Implementation plan

- `apps/api/src/gift-certificates/application/barber-certificate-redemption.service.ts` — Погашення зі сканом/введенням коду; баланс і термін перевіряються.
- `apps/api/src/gift-certificates/domain/certificate-redemption.ts` — Списання частини/повного покриття; чек з джерелом.
- `apps/api/src/gift-certificates/infrastructure/barber-certificate.controller.ts` — Історія погашень сертифіката в адмінці.
- `apps/api/src/gift-certificates/application/barber-certificate-redemption.spec.ts` — Proves: Погашення зі сканом/введенням коду; баланс і термін перевіряються.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/gift-certificates/application/barber-certificate-redemption.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/gift-certificates/application/barber-certificate-redemption.spec.ts` exit 0

## Why

Сертифікат, який не закривається операцією в місці надання, — ризик помилки балансу на касі; сканером закриваємо час у приймальні.

## Sources

- gift-certificates.md; T-210/211 (видача/баланс), T-4434 (чек); GFT-* (AC)

## Done

- [ ] Погашення зі сканом/введенням коду; баланс і термін перевіряються
- [ ] Списання частини/повного покриття; чек з джерелом
- [ ] Історія погашень сертифіката в адмінці

## Risks

- [ ] **Подвійне погашення**: ідемпотентність скану (однаковий код двічі = один транш)

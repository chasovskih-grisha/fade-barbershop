# T-274 · Магазин: кошик і оформлення

- **Stage**: M5 (phase 27, слайс 1 з 3) · **Tags**: backend · **Complexity**: senior · **Depends on**: T-270, T-271 (сесія і профіль покупця вже працюють)
- **StoryPoints**: 8

## What

`SHOP-WEB-01…03`: каталог (сітка, фільтр категорій, картка товару з варіантами і сток-бейджем), кошик (позиції, кількість, повторна перевірка стоку), оформлення: вхід OTP (якщо не залогінений) → адреса/відділення НП або самовивіз → підтвердження замовлення в статусі `new`. Статуси замовлення і «Мої замовлення» в `/account` (SHOP-ACC-01/02) — в цьому ж слайсі.

## Implementation plan

- `apps/api/src/shop/infrastructure/shop-cart.providers.ts` — Замовлення створюється end-to-end без оплати (статус new).
- `apps/api/src/shop/infrastructure/shop-cart.controller.ts` — Сток перевіряється двічі: при додаванні і при підтвердженні.
- `apps/api/src/shop/infrastructure/prisma-shop-cart.repository.ts` — Сток перевіряється двічі: при додаванні і при підтвердженні.
- `apps/api/src/shop/application/cart-checkout.spec.ts` — Proves: Замовлення створюється end-to-end без оплати (статус new).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/cart-checkout.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/cart-checkout.spec.ts` exit 0

## Sources

- `SHOP-WEB-01…03`, `SHOP-ACC-01/02`, `SHOP-020` (перевірка стоку при додаванні)

## Done

- [ ] Замовлення створюється end-to-end без оплати (статус `new`)
- [ ] Сток перевіряється двічі: при додаванні і при підтвердженні

## Risks

- [ ] **Міграції**: зміна схеми ламає існуючі дані — migration з backfill-планом
- [ ] **Події домену**: підписки ідемпотентні (патерн ADR 0009/0016)


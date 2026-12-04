# T-4479 · Нагадування про покинутий кошик магазину

- **Stage**: M5 (phase 10) · **Tags**: backend, shop, campaigns · **Complexity**: middle · **Depends on**: T-274, T-080, T-4434
- **StoryPoints**: 5

## What

Кошик, залишений без оформлення (T-276): подія «закинутий» через N хвилин/днів, одне нагадування (канал пріоритезації T-4431, ДКЗ згода), без спаму, з посиланням на кошик (deep link T-4427). Якщо клієнт повернувся або відписався — не шлемо.



## Implementation plan

- `apps/api/src/shop/domain/cart.ts` — Подія «кошик закинутий» і одне нагадування (канали конфіг).
- `apps/api/src/shop/application/cart.ts` — Відписка і повернення обривають кампанію (тест).
- `apps/api/src/shop/infrastructure/shop-cart.providers.ts` — Метрика конверсії нагадування.
- `apps/api/src/shop/application/cart-checkout.spec.ts` — Proves: Подія «кошик закинутий» і одне нагадування (канали конфіг).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/cart-checkout.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/cart-checkout.spec.ts` exit 0

## Why

Покинутий кошик у шопі — 70% втрата; одне ввічливе нагадування повертає значну частку без «спаму».

## Sources

- online-shop.md; T-274/276, T-4434 (чек-процес), campaigns.md; приватність

## Done

- [ ] Подія «кошик закинутий» і одне нагадування (канали конфіг)
- [ ] Відписка і повернення обривають кампанію (тест)
- [ ] Метрика конверсії нагадування

## Risks

- [ ] **Подвійне нагадування**: тайм-аут синхронізований з тайм-аутом резерву (T-4469) — не шлемо про те, що вже видалено

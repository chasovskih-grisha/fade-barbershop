# T-274 · Магазин: кошик і оформлення

- **Stage**: M5 (phase 27, слайс 1 з 3) · **Tags**: backend · **Complexity**: senior · **Depends on**: T-270, T-271 (сесія і профіль покупця вже працюють)
- **StoryPoints**: 8

## What

`SHOP-WEB-01…03`: каталог (сітка, фільтр категорій, картка товару з варіантами і сток-бейджем), кошик (позиції, кількість, повторна перевірка стоку), оформлення: вхід OTP (якщо не залогінений) → адреса/відділення НП або самовивіз → підтвердження замовлення в статусі `new`. Статуси замовлення і «Мої замовлення» в `/account` (SHOP-ACC-01/02) — в цьому ж слайсі.

## Sources

- `SHOP-WEB-01…03`, `SHOP-ACC-01/02`, `SHOP-020` (перевірка стоку при додаванні)

## Done

- [ ] Замовлення створюється end-to-end без оплати (статус `new`)
- [ ] Сток перевіряється двічі: при додаванні і при підтвердженні

## Risks

- [ ] **Міграції**: зміна схеми ламає існуючі дані — migration з backfill-планом
- [ ] **Події домену**: підписки ідемпотентні (патерн ADR 0009/0016)

## Review (2026-11-29)

Слайс закритий end-to-end без оплати: кошик (`ShopCart`, злиття позицій за варіантом і локацією, `quantity: 0` прибирає рядок), оформлення (`PlaceShopOrderHandler`) створює `ShopOrder` у статусі `new`, списує сток умовним `updateMany quantity >= n` в одній транзакції (двоє покупців останньої одиниці → `ShopStockUnavailableError`) і пише `shop.order.placed`. Сток перевіряється при додаванні в кошик і вдруге при підтвердженні. Кабінет: `GET /shop/orders`, скасування до відправки, `GET /shop/orders/:id`. Доставка — самовивіз або НП (місто + відділення).

Каталог (`SHOP-WEB-01`) не переписано — він у `apps/api/src/shop` з T-270; слайс додає лише кошик, оформлення й життєвий цикл замовлення.

Поза рядом лишається оплата (T-275): `ShopOrder` має статуси `new → paid → packing → shipped | ready_pickup → completed`, але жодного платіжного інтеграції тут немає.

## Implementation plan

Paths:
- apps/api/src/shop/domain/cart.ts
- apps/api/src/shop/domain/order.ts
- apps/api/src/shop/domain/order-types.ts
- apps/api/src/shop/domain/order-rules.ts
- apps/api/src/shop/domain/shop-events.ts
- apps/api/src/shop/domain/ports.ts
- apps/api/src/shop/application/cart.ts
- apps/api/src/shop/application/checkout.ts
- apps/api/src/shop/application/ordering.fakes.ts
- apps/api/src/shop/application/ordering.spec.setup.ts
- apps/api/src/shop/application/cart-checkout.spec.ts
- apps/api/src/shop/application/order.spec.ts
- apps/api/src/shop/infrastructure/prisma-shop-cart.repository.ts
- apps/api/src/shop/infrastructure/prisma-shop-order.repository.ts
- apps/api/src/shop/infrastructure/shop-ordering-rows.ts
- apps/api/src/shop/infrastructure/shop-cart.providers.ts
- apps/api/src/shop/infrastructure/shop-cart.controller.ts
- apps/api/src/shop/infrastructure/shop-orders.controller.ts
- apps/api/src/shop/infrastructure/shop-ordering.dto.ts
- apps/api/src/shop/infrastructure/shop-ordering-io.provider.ts
- apps/api/src/shop/infrastructure/shop-ordering.providers.ts
- apps/api/src/shop/infrastructure/shop.module.ts

Checks:
- pnpm --filter @fade/api exec jest --runTestsByPath "$PWD/apps/api/src/shop/application/cart-checkout.spec.ts" "$PWD/apps/api/src/shop/application/order.spec.ts"

## Implementation notes

- apps/api/src/shop/application/cart-checkout.spec.ts
- apps/api/src/shop/application/cart.ts
- apps/api/src/shop/application/checkout.ts
- apps/api/src/shop/application/order.spec.ts
- apps/api/src/shop/application/ordering.fakes.ts
- apps/api/src/shop/application/ordering.spec.setup.ts
- apps/api/src/shop/domain/cart.ts
- apps/api/src/shop/domain/order-rules.ts
- apps/api/src/shop/domain/order-types.ts
- apps/api/src/shop/domain/order.ts
- apps/api/src/shop/domain/ports.ts
- apps/api/src/shop/domain/shop-events.ts
- apps/api/src/shop/infrastructure/prisma-shop-cart.repository.ts
- apps/api/src/shop/infrastructure/prisma-shop-order.repository.ts
- apps/api/src/shop/infrastructure/shop-cart.controller.ts
- apps/api/src/shop/infrastructure/shop-cart.providers.ts
- apps/api/src/shop/infrastructure/shop-ordering-io.provider.ts
- apps/api/src/shop/infrastructure/shop-ordering-rows.ts
- apps/api/src/shop/infrastructure/shop-ordering.dto.ts
- apps/api/src/shop/infrastructure/shop-ordering.providers.ts
- apps/api/src/shop/infrastructure/shop-orders.controller.ts
- apps/api/src/shop/infrastructure/shop.module.ts

## QA

- `pnpm --filter @fade/api exec jest --runTestsByPath "$PWD/apps/api/src/shop/application/cart-checkout.spec.ts" "$PWD/apps/api/src/shop/application/order.spec.ts"` exit 0

# T-271 · Shop-lite: 48-hour 'to cash desk' reserve

- **Stage**: M5 (v1.1, phase 27) · **Tags**: backend · **Complexity**: middle · **Depends on**: T-270, T-011 (shared session)
- **StoryPoints**: 5

## What

SHOP-010…013 + SHOP-BAR-01: CTA "Book to cash desk" on shop.fade.com.ua → location selection → 48-hour reserve (configurable); stock is deducted, expired — returned automatically (`ShopReservationExpired`); client confirmation; cancellation by the client; "Issued" mark by admin/barber; client without push — statuses in the cabinet (SHOP-004). Shared session: logged in on the website — logged in in the shop.

## Sources

- `SHOP-001, SHOP-004, SHOP-010…013, SHOP-BAR-01`; `docs/online-shop.md` (shop-lite); **ADR 0017** (session)

## Done

- [ ] Full reserve lifecycle with auto-expiration
- [ ] "booking → cash desk" conversion visible in analytics

## Risks

- [ ] **48-hour reserve**: release of reserve — timer

## Review (2026-11-29)

Локально виконувана частина закрита в `apps/api/src/shop`: агрегат `ShopReservation` (active → picked_up | cancelled | expired, вікно 48 год, `hours` перевизначає), списання стоку при створенні й повернення при скасуванні/спливі, `ShopReservationSweep` + воркер (60 с) і адмін-роут, події `reservation.created/picked_up/expired/cancelled` в `OutboxMessage` (`aggregateType: 'shop'`). Конверсія «резерв → каса» рахується з цих подій в аналітиці (SHOP-013) — окремої таблиці не треба.

Не входить у цей ряд і лишається відкритим у T-275: оплата й фіскалізація. `ShopReservation` навмисно не має платіжного статусу.

## Implementation plan

Paths:
- apps/api/src/shop/domain/reservation.ts
- apps/api/src/shop/domain/shop-events.ts
- apps/api/src/shop/domain/ports.ts
- apps/api/src/shop/application/reservations.ts
- apps/api/src/shop/application/reservation-support.ts
- apps/api/src/shop/application/reservation-sweep.ts
- apps/api/src/shop/application/shop-errors.ts
- apps/api/src/shop/application/shop.fakes.ts
- apps/api/src/shop/application/ordering.fakes.ts
- apps/api/src/shop/application/ordering-doubles.fakes.ts
- apps/api/src/shop/application/ordering.spec.setup.ts
- apps/api/src/shop/application/reservations.spec.ts
- apps/api/src/shop/infrastructure/prisma-shop-reservation.repository.ts
- apps/api/src/shop/infrastructure/prisma-shop-product.repository.ts
- apps/api/src/shop/infrastructure/prisma-shop-outbox.ts
- apps/api/src/shop/infrastructure/shop-ordering-rows.ts
- apps/api/src/shop/infrastructure/shop-ordering.dto.ts
- apps/api/src/shop/infrastructure/shop-ordering-io.provider.ts
- apps/api/src/shop/infrastructure/shop-ordering.providers.ts
- apps/api/src/shop/infrastructure/shop-http-errors.ts
- apps/api/src/shop/infrastructure/shop-reservations.controller.ts
- apps/api/src/shop/infrastructure/admin-shop-reservations.controller.ts
- apps/api/src/shop/infrastructure/shop-reservation-expiry.worker.ts
- apps/api/src/shop/infrastructure/shop.module.ts
- apps/api/prisma/schema.prisma
- apps/api/prisma/migrations/20261231010000_shop_ordering/migration.sql
- apps/api/prisma/migrations/20261231010000_shop_ordering/rollback.sql

Checks:
- pnpm --filter @fade/api exec jest --runTestsByPath "$PWD/apps/api/src/shop/application/reservations.spec.ts"

## Implementation notes

- apps/api/prisma/migrations/20261231010000_shop_ordering/migration.sql
- apps/api/prisma/migrations/20261231010000_shop_ordering/rollback.sql
- apps/api/prisma/schema.prisma
- apps/api/src/shop/application/ordering-doubles.fakes.ts
- apps/api/src/shop/application/ordering.fakes.ts
- apps/api/src/shop/application/ordering.spec.setup.ts
- apps/api/src/shop/application/reservation-support.ts
- apps/api/src/shop/application/reservation-sweep.ts
- apps/api/src/shop/application/reservations.spec.ts
- apps/api/src/shop/application/reservations.ts
- apps/api/src/shop/application/shop-errors.ts
- apps/api/src/shop/application/shop.fakes.ts
- apps/api/src/shop/domain/ports.ts
- apps/api/src/shop/domain/reservation.ts
- apps/api/src/shop/domain/shop-events.ts
- apps/api/src/shop/infrastructure/admin-shop-reservations.controller.ts
- apps/api/src/shop/infrastructure/prisma-shop-outbox.ts
- apps/api/src/shop/infrastructure/prisma-shop-product.repository.ts
- apps/api/src/shop/infrastructure/prisma-shop-reservation.repository.ts
- apps/api/src/shop/infrastructure/shop-http-errors.ts
- apps/api/src/shop/infrastructure/shop-ordering-io.provider.ts
- apps/api/src/shop/infrastructure/shop-ordering-rows.ts
- apps/api/src/shop/infrastructure/shop-ordering.dto.ts
- apps/api/src/shop/infrastructure/shop-ordering.providers.ts
- apps/api/src/shop/infrastructure/shop-reservation-expiry.worker.ts
- apps/api/src/shop/infrastructure/shop-reservations.controller.ts
- apps/api/src/shop/infrastructure/shop.module.ts

## QA

- `pnpm --filter @fade/api exec jest --runTestsByPath "$PWD/apps/api/src/shop/application/reservations.spec.ts"` exit 0

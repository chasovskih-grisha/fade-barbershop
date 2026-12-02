# T-270 · Контекст `shop`: Product/Variant/Stock

- **Stage**: M5 (phase 27; каркас — v1.1) · **Tags**: backend · **Complexity**: middle · **Depends on**: T-020, T-002 (бакет media)
- **StoryPoints**: 5

## What

`shop` у моноліті (без нового сервісу — ADR 0002): Product (опис, бренд, категорія, фото в `media.fade.com.ua` — SHOP-003), ProductVariant (об'єм/колір, окремі ціна і сток), StockItem по локаціях; **не змішується з `catalog` послуг** (SHOP-002); вимкнений товар зникає негайно. Події `ShopReservation*`, `Order*` — у плані контексту.

## Sources

- `SHOP-002/003`; `docs/online-shop.md` (каталог і склад); ADR 0017 (media, CORS)

## Done

- [ ] Модель і адмін-CRUD працюють
- [ ] Фото в media-бакеті з CDN

## Risks

- [ ] **Межа магазину**: замовлення не рахуються у 7-й візит (SHOP-024)

## Implementation plan

Paths:

- apps/api/src/shop/domain/product.ts
- apps/api/src/shop/domain/product-types.ts
- apps/api/src/shop/domain/product-rules.ts
- apps/api/src/shop/domain/variant.ts
- apps/api/src/shop/domain/ports.ts
- apps/api/src/shop/application/create-product.ts
- apps/api/src/shop/application/update-product.ts
- apps/api/src/shop/application/set-product-active.ts
- apps/api/src/shop/application/add-variant.ts
- apps/api/src/shop/application/load-product.ts
- apps/api/src/shop/application/set-stock.ts
- apps/api/src/shop/application/list-products.ts
- apps/api/src/shop/application/upload-product-photo.ts
- apps/api/src/shop/application/shop-errors.ts
- apps/api/src/shop/application/shop.fakes.ts
- apps/api/src/shop/application/shop.spec.setup.ts
- apps/api/src/shop/infrastructure/shop-product-row.ts
- apps/api/src/shop/infrastructure/prisma-shop-product.repository.ts
- apps/api/src/shop/infrastructure/admin-shop-products.dto.ts
- apps/api/src/shop/infrastructure/admin-shop-products.controller.ts
- apps/api/src/shop/infrastructure/admin-shop-variants.controller.ts
- apps/api/src/shop/infrastructure/shop.module.ts
- apps/api/src/shop/application/shop-catalog.spec.ts
- apps/api/src/shop/application/shop-variants-stock.spec.ts
- apps/api/src/app.module.ts
- apps/api/src/catalog/infrastructure/services.module.ts
- apps/api/prisma/migrations/20261231000000_shop_catalog/migration.sql
- apps/api/prisma/migrations/20261231000000_shop_catalog/rollback.sql

Checks:

- pnpm --filter @fade/api exec jest --runTestsByPath "$PWD/apps/api/src/shop/application/shop-catalog.spec.ts" "$PWD/apps/api/src/shop/application/shop-variants-stock.spec.ts"

## Implementation notes

- apps/api/prisma/migrations/20261231000000_shop_catalog/migration.sql
- apps/api/prisma/migrations/20261231000000_shop_catalog/rollback.sql
- apps/api/src/shop/application/add-variant.ts
- apps/api/src/shop/application/create-product.ts
- apps/api/src/shop/application/list-products.ts
- apps/api/src/shop/application/load-product.ts
- apps/api/src/shop/application/set-product-active.ts
- apps/api/src/shop/application/set-stock.ts
- apps/api/src/shop/application/shop-catalog.spec.ts
- apps/api/src/shop/application/shop-errors.ts
- apps/api/src/shop/application/shop-variants-stock.spec.ts
- apps/api/src/shop/application/shop.fakes.ts
- apps/api/src/shop/application/shop.spec.setup.ts
- apps/api/src/shop/application/update-product.ts
- apps/api/src/shop/application/upload-product-photo.ts
- apps/api/src/shop/domain/ports.ts
- apps/api/src/shop/domain/product-rules.ts
- apps/api/src/shop/domain/product-types.ts
- apps/api/src/shop/domain/product.ts
- apps/api/src/shop/domain/variant.ts
- apps/api/src/shop/infrastructure/admin-shop-products.controller.ts
- apps/api/src/shop/infrastructure/admin-shop-products.dto.ts
- apps/api/src/shop/infrastructure/admin-shop-variants.controller.ts
- apps/api/src/shop/infrastructure/prisma-shop-product.repository.ts
- apps/api/src/shop/infrastructure/shop-product-row.ts
- apps/api/src/shop/infrastructure/shop.module.ts

## QA

- `pnpm --filter @fade/api exec jest --runTestsByPath "$PWD/apps/api/src/shop/application/shop-catalog.spec.ts" "$PWD/apps/api/src/shop/application/shop-variants-stock.spec.ts"` exit 0

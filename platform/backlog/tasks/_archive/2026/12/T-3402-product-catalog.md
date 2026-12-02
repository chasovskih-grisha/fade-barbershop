# T-3402 · Каталог товарів

- **Stage**: M6 (phase 40) · **Tags**: backend, retail · **Complexity**: middle · **Depends on**: T-270
- **StoryPoints**: 12

## What
Каталог товарів: варіанти (розмір/об'єм/запах), бандли (комплекти), набори для візиту, штрих-коди (EAN-13/Code128), QR-коди, себевартість, маржа, категорії, бренди, сезонність, digital products (сертифікати, підписки).

## Why
Гнучкий мерч. Бандли підвищують AOV. Штрих-коди для POS/сканування. Digital — нульова логістика.

## Sources
- `shop.md` §Catalog
- docs/product-catalog.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі

## Implementation plan

Paths:

- `apps/api/src/shop/domain/catalog-kinds.ts`
- `apps/api/src/shop/domain/catalog-kinds.spec.ts`
- `apps/api/src/shop/domain/barcode.ts`
- `apps/api/src/shop/domain/barcode.spec.ts`
- `apps/api/src/shop/domain/margin.ts`
- `apps/api/src/shop/domain/margin.spec.ts`
- `apps/api/src/shop/domain/bundle.ts`
- `apps/api/src/shop/domain/bundle.spec.ts`
- `apps/api/src/shop/domain/product-types.ts`
- `apps/api/src/shop/domain/product.ts`
- `apps/api/src/shop/domain/variant.ts`
- `apps/api/src/shop/domain/ports.ts`
- `apps/api/src/shop/application/bundles.ts`
- `apps/api/src/shop/application/bundles.spec.ts`
- `apps/api/src/shop/application/bundle.fakes.ts`
- `apps/api/src/shop/application/add-variant.ts`
- `apps/api/src/shop/application/shop.fakes.ts`
- `apps/api/src/shop/infrastructure/prisma-shop-product.repository.ts`
- `apps/api/src/shop/infrastructure/prisma-shop-bundle.repository.ts`
- `apps/api/src/shop/infrastructure/shop-product-row.ts`
- `apps/api/src/shop/infrastructure/shop-bundle-row.ts`
- `apps/api/src/shop/infrastructure/admin-shop-bundles.controller.ts`
- `apps/api/src/shop/infrastructure/admin-shop-bundles.dto.ts`
- `apps/api/src/shop/infrastructure/shop.module.ts`
- `apps/api/prisma/schema.prisma`
- `apps/api/prisma/migrations/20261231120000_shop_catalog_extensions/migration.sql`
- `apps/api/prisma/migrations/20261231120000_shop_catalog_extensions/rollback.sql`

Slices (the What list in order): kinds and seasons (`catalog-kinds`), barcodes and
QR payload (`barcode`), cost and margin (`margin`), bundles (`bundle` + use case +
repository), then product/variant fields, Prisma columns and the admin endpoint.

Checks:

- `pnpm --filter @fade/api exec jest --runTestsByPath "$PWD/apps/api/src/shop/domain/catalog-kinds.spec.ts" "$PWD/apps/api/src/shop/domain/barcode.spec.ts" "$PWD/apps/api/src/shop/domain/margin.spec.ts" "$PWD/apps/api/src/shop/domain/bundle.spec.ts" "$PWD/apps/api/src/shop/application/bundles.spec.ts"`

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.

## Implementation notes

- apps/api/prisma/migrations/20261231120000_shop_catalog_extensions/migration.sql
- apps/api/prisma/migrations/20261231120000_shop_catalog_extensions/rollback.sql
- apps/api/prisma/schema.prisma
- apps/api/src/shop/application/bundle.fakes.ts
- apps/api/src/shop/application/bundles.spec.ts
- apps/api/src/shop/application/bundles.ts
- apps/api/src/shop/application/shop.fakes.ts
- apps/api/src/shop/application/variant-lookup.spec.ts
- apps/api/src/shop/application/variant-lookup.ts
- apps/api/src/shop/domain/barcode.spec.ts
- apps/api/src/shop/domain/barcode.ts
- apps/api/src/shop/domain/bundle.spec.ts
- apps/api/src/shop/domain/bundle.ts
- apps/api/src/shop/domain/catalog-kinds.spec.ts
- apps/api/src/shop/domain/catalog-kinds.ts
- apps/api/src/shop/domain/margin.spec.ts
- apps/api/src/shop/domain/margin.ts
- apps/api/src/shop/domain/ports.ts
- apps/api/src/shop/domain/product-details.ts
- apps/api/src/shop/domain/product-types.ts
- apps/api/src/shop/domain/product.ts
- apps/api/src/shop/domain/variant.ts
- apps/api/src/shop/infrastructure/admin-shop-bundles.controller.ts
- apps/api/src/shop/infrastructure/admin-shop-bundles.dto.ts
- apps/api/src/shop/infrastructure/prisma-shop-bundle.repository.ts
- apps/api/src/shop/infrastructure/prisma-shop-product.repository.ts
- apps/api/src/shop/infrastructure/shop-bundle-row.ts
- apps/api/src/shop/infrastructure/shop-bundle.providers.ts
- apps/api/src/shop/infrastructure/shop-product-row.ts
- apps/api/src/shop/infrastructure/shop-product-write.ts
- apps/api/src/shop/infrastructure/shop.module.ts

## QA

- `pnpm --filter @fade/api exec jest --runTestsByPath "$PWD/apps/api/src/shop/domain/catalog-kinds.spec.ts" "$PWD/apps/api/src/shop/domain/barcode.spec.ts" "$PWD/apps/api/src/shop/domain/margin.spec.ts" "$PWD/apps/api/src/shop/domain/bundle.spec.ts" "$PWD/apps/api/src/shop/application/bundles.spec.ts"` exit 0

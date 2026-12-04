# T-3402 · Каталог товарів

- **Stage**: M6 (phase 40) · **Tags**: backend, retail · **Complexity**: middle · **Depends on**: T-270
- **StoryPoints**: 12

## What
Каталог товарів: варіанти (розмір/об'єм/запах), бандли (комплекти), набори для візиту, штрих-коди (EAN-13/Code128), QR-коди, себевартість, маржа, категорії, бренди, сезонність, digital products (сертифікати, підписки).



## Implementation plan

- `apps/api/src/shop/domain/product.ts` — Каталог товарів: варіанти (розмір/об'єм/запах), бандли (комплекти), набори для візиту, штрих-коди (EAN-13/Code128), QR-коди, себевартість, маржа, категорії, бренди, сезонність, digital products (сертифікати, підписки).
- `apps/api/scripts/seed/data-catalog.ts` — Каталог товарів: варіанти (розмір/об'єм/запах), бандли (комплекти), набори для візиту, штрих-коди (EAN-13/Code128), QR-коди, себевартість, маржа, категорії, бренди, сезонність, digital products (сертифікати, підписки).
- `apps/api/src/shop/domain/product-rules.ts` — Каталог товарів: варіанти (розмір/об'єм/запах), бандли (комплекти), набори для візиту, штрих-коди (EAN-13/Code128), QR-коди, себевартість, маржа, категорії, бренди, сезонність, digital products (сертифікати, підписки).
- `apps/api/src/shop/domain/catalog-kinds.spec.ts` — Proves: Каталог товарів: варіанти (розмір/об'єм/запах), бандли (комплекти), набори для візиту, штрих-коди (EAN-13/Code128), QR-коди, себевартість, маржа, категорії,….

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/domain/catalog-kinds.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/domain/catalog-kinds.spec.ts` exit 0

## Why
Гнучкий мерч. Бандли підвищують AOV. Штрих-коди для POS/сканування. Digital — нульова логістика.

## Sources
- `shop.md` §Catalog
- docs/product-catalog.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.

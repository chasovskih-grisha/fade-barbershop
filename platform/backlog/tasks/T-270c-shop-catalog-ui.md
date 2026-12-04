# T-270c · Catalog UI shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270a, T-024
- **StoryPoints**: 5

## What

Catalog UI for online shop:
- Product grid layout (responsive)
- Product cards (image, title, price, stock badge)
- Category filters (T-4412)
- Search functionality
- Sort options (price, popularity, newest)
- Product detail page
- Breadcrumb navigation

## Implementation plan

- `apps/web/src/lib/api/catalog.ts` — Product grid works.
- `apps/api/src/shop/domain/catalog-kinds.ts` — Product cards work.
- `apps/admin/src/app/services/use-catalog.ts` — Category filters work.
- `apps/api/src/shop/domain/catalog-kinds.spec.ts` — Proves: Product grid works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/domain/catalog-kinds.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/domain/catalog-kinds.spec.ts` exit 0

## Sources

- T-270 (shop context)
- T-024 (catalog prices)
- T-4412 (service categories)
- design-system.md

## Done

- [ ] Product grid works
- [ ] Product cards work
- [ ] Category filters work
- [ ] Search works
- [ ] Sort works
- [ ] Product detail works
- [ ] Breadcrumbs work

## Risks

- [ ] **Performance**: large catalog render performance on mobile devices.

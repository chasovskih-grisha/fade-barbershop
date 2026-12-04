# T-4470 · Повернення/обмін товару магазину

- **Stage**: M5 (phase 10) · **Tags**: backend, shop, finance · **Complexity**: middle · **Depends on**: T-275, T-094
- **StoryPoints**: 5

## What

Флоу повернення товару: заява (причина/стан), перевірка прав (термін, чек), повернення оплати — на картку або StoreCredit (T-4465), обмін на інший SKU, журнал повернень із чек-ревоми. Інтеграція з T-094 (оплати) та зі складом (T-4469).



## Implementation plan

- `apps/api/src/shop/domain/shop-events.ts` — Повернення з правом (термін, стан) → варіанти відшкодування.
- `apps/api/src/shop/application/shop.fakes.ts` — Обмін лагає через склад (TTL не порушує); чек-ревома.
- `apps/api/src/shop/application/shop-errors.ts` — Журнал повернень для бухгалтерії (payroll.md).
- `apps/api/src/shop/application/shop-catalog.spec.ts` — Proves: Повернення з правом (термін, стан) → варіанти відшкодування.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-catalog.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-catalog.spec.ts` exit 0

## Why

Повернення в магазині — юридична частина торгівлі (онлайн-торгівля закон) і гнучкість CLT-01; без формальної схеми бухгалтер вирішує самовільно.

## Sources

- online-shop.md; T-275 (оплата магазину), T-094; фін. журнал (T-4404)

## Done

- [ ] Повернення з правом (термін, стан) → варіанти відшкодування
- [ ] Обмін лагає через склад (TTL не порушує); чек-ревома
- [ ] Журнал повернень для бухгалтерії (payroll.md)

## Risks

- [ ] **Подвійне повернення**: ідемпотентність операції повернення (один раз на позицію)

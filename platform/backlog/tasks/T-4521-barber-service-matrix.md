# T-4521 · Матриця «барбер × послуга» (спеціалізація)

- **Stage**: M1 (phase 4) · **Tags**: backend, catalog · **Complexity**: middle · **Depends on**: T-040, T-023, T-4507
- **StoryPoints**: 8

## What

Зв'язок «який барбер виконує які послуги» на рівні локації: `BarberService` (barberId, serviceId, locationId; фільтри за категоріями — «всі послуги розділу»). Впливає на: (1) доступність — слоти барбера генеруються лише для його послуг; (2) booking-flow крок 2 — барбери, що не роблять обрану послугу, не показуються у виборі; (3) адмінка — інтерфейс «які послуги робить барбер» (форми T-4507: Select/Toggle). Дефолт «все» для простого барбершопу; матриця — опційна розширюваність.



## Implementation plan

- `apps/admin/src/app/barbers/use-barber-matrix.ts` — BarberService у catalog: модель, валідації, дефолт «всі».
- `apps/admin/src/app/barbers/barber-matrix-data.ts` — Availability фільтрує слоти за матрицею; крок 2 показує лише релевантних барберів.
- `apps/admin/src/app/barbers/barber-matrix-categories.ts` — Адмін-UI матриці (Select/Toggle з T-4507), без hex.
- `apps/admin/src/app/barbers/barber-matrix-data.test.ts` — Proves: BarberService у catalog: модель, валідації, дефолт «всі».

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/barbers/barber-matrix-data.test.ts`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/barbers/barber-matrix-data.test.ts` exit 0

## Why

Зараз будь-який активний барбер локації показується для будь-якої послуги (`MNG-ADM-05` — лише «деактивований»). Реальні барбершопи мають спеціалізацію (не всі роблять бороду/фарбу), і клієнт бачить слот барбера, який послугу не виконує. Без матриці гнучкість маршрутизації запису обмежена «будь-яким» або ручними комбо.

## Sources

- `apps/api/src/catalog/README.md` (Service, ServicePrice, періодичність)
- `apps/api/src/scheduling/README.md` (слоти барбера, availability)
- `docs/booking-flow.md` §Екран 2 (список барберів локації)
- `docs/admin-screens.md` §4–5 (барбери, календар)

## Done

- [ ] `BarberService` у catalog: модель, валідації, дефолт «всі»
- [ ] Availability фільтрує слоти за матрицею; крок 2 показує лише релевантних барберів
- [ ] Адмін-UI матриці (Select/Toggle з T-4507), без hex
- [ ] «Будь-який барбер» враховує матрицю (лише барбери послуги); Tests; `pnpm docs:validate` зелений

## Risks

- [ ] Матриця ламає «Будь-який барбер» + father-son (T-044) — звужується до спільних послуг
- [ ] Продуктивність availability: N барберів × M послуг — індексація

## Розбивка (слайси, 8 SP)

1. **T-4521a · Модель матриці та фільтр слотів** *(middle, 4 SP)* — `BarberService`, дефолт «всі», фільтр availability і «Будь-який».
2. **T-4521b · Адмін-UI матриці + вплив на флоу** *(middle, 4 SP)* — інтерфейс з T-4507, фільтр кроку 2, father-son спільні послуги.

## Re-verified at 91202f68

Umbrella still open at `91202f68`: its own review commit `7fb76813` shipped the matrix filter and
tests, but slice T-4521b (`m1.md:224` → `todo`) still owns the admin drawer and the father-son
overlap. Its `Done` list has «Адмін-UI матриці» unticked. Unblocks when T-4521b closes.

# T-4485 · Мережевий звіт по локаціям

- **Stage**: M6 (phase 40) · **Tags**: backend, analytics · **Complexity**: middle · **Depends on**: T-3200, T-105
- **StoryPoints**: 5

## What

Звіт рівня мережі: порівняння локацій (заповненість, запис, no-show, чеки, лояльність) на одному екрані поверх звітів T-3200; сумарні агрегати і розбивка по локаціях з рангом і динамікою за період.



## Implementation plan

- `apps/api/scripts/seed/service-location.ts` — Порівняльний звіт по локаціях (сумарно + ранг); агрегати з подій.
- `apps/api/src/locations/domain/location.ts` — Період/крітерії налаштовуються без зміни коду.
- `apps/api/src/locations/location.service.ts` — Доступ обмежений (role network_admin, патерн T-4486).
- `apps/api/src/locations/domain/address.spec.ts` — Proves: Порівняльний звіт по локаціях (сумарно + ранг); агрегати з подій.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/locations/domain/address.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/locations/domain/address.spec.ts` exit 0

## Why

Операційно: яка локація запа дає прибуток, яка втрачає відгук/броні — видно лише при зіставленні.

## Sources

- analytics README; T-3200 (звіти), T-105 (мережа); адмін-налаштування мережі

## Done

- [ ] Порівняльний звіт по локаціях (сумарно + ранг); агрегати з подій
- [ ] Період/крітерії налаштовуються без зміни коду
- [ ] Доступ обмежений (role network_admin, патерн T-4486)

## Risks

- [ ] **Несвіжий факт**: дані з read-моделей, а не «живий пересчет» при кожному перегляді (навантаження)

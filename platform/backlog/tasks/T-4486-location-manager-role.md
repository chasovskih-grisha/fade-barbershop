# T-4486 · Роль location_manager (скоуп локації)

- **Stage**: M6 (phase 40) · **Tags**: backend, security, admin · **Complexity**: middle · **Depends on**: T-105, T-106, T-2400
- **StoryPoints**: 8

## What

Роль `location_manager` з обмеженням дій до своєї локації (список/дані, каталог, графік, CRM, звіти лише своєї), ЦЧ один з T-4485/інші cross-location недоступні; матриця прав розширюється (T-2400 патерн), журнал дій створює нижній рівень auditing.



## Implementation plan

- `apps/api/src/identity/domain/role.ts` — Роль зі скоупом локації; перевірки на кожній дії (не UI-only).
- `apps/api/scripts/seed/service-location.ts` — Tests: менеджер A не читає дані локації B.
- `apps/api/src/locations/domain/location.ts` — Журнал дій з фіксацією скоупу.
- `apps/api/src/locations/domain/address.spec.ts` — Proves: Роль зі скоупом локації; перевірки на кожній дії (не UI-only).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/locations/domain/address.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/locations/domain/address.spec.ts` exit 0

## Why

Менеджер окремої точки не повинен бачити чужі клієнти/фін — це і безпека, і штатна структура мережі.

## Sources

- admin-screens.md §16; ADR 0027 (ролі); T-105/106 (мережа), T-2400 (матриця прав)

## Done

- [ ] Роль зі скоупом локації; перевірки на кожній дії (не UI-only)
- [ ] Tests: менеджер A не читає дані локації B
- [ ] Журнал дій (T-3604) з фіксацією скоупу

## Risks

- [ ] **Дірка фільтра**: фільтрація в запиті DB, а не просто відображення — тест на рівні use case

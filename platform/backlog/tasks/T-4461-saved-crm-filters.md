# T-4461 · Збережені CRM-фільтри

- **Stage**: M4 (phase 8) · **Tags**: backend, crm · **Complexity**: junior · **Depends on**: T-060, T-4424
- **StoryPoints**: 3

## What

Список клієнтів CRM розширюється зберіганням фільтрів: набір (стать, локація, останній візит, мітки T-4424, діапазон дат) зберігається як сесійний прев'ю-фільтр, потім «зберегти як» для повторного використання; швидкий доступ з дашборду; виконування кожні N — на T-4461але. Фільтр не створює нову сутність сегмента — лише збережений запит.



## Implementation plan

- `apps/api/src/crm/domain/saved-client-filter.ts` — CRUD збережених фільтрів; повторне виконання однією клікою.
- `apps/api/src/crm/application/saved-client-filter.service.ts` — Фільтри містять момент-читання (без живих даних у прев'ю).
- `apps/api/src/crm/infrastructure/admin-client-filters.controller.ts` — Юніт-тест на коректність запитів.
- `apps/api/src/crm/application/saved-client-filter.spec.ts` — Proves: CRUD збережених фільтрів; повторне виконання однією клікою.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/crm/application/saved-client-filter.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/crm/application/saved-client-filter.spec.ts` exit 0

## Why

Оператор щодня повторює «ті, хто не був 60 днів, локація А»; збережені фільтри — найшвидший робочий інструмент.

## Sources

- crm README; admin-screens.md §6; T-060, T-4424

## Done

- [ ] CRUD збережених фільтрів; повторне виконання однією клікою
- [ ] Фільтри містять момент-читання (без живих даних у прев'ю)
- [ ] Юніт-тест на коректність запитів

## Risks

- [ ] **Дрейф даних**: збережений фільтр показує змінені мітки/статус — перерахунок на читання (T-061)

# T-4525c · Навігація і стани локації (3/13)

- **Stage**: M3 (phase 14) · **Tags**: frontend · **Complexity**: junior · **Depends on**: T-4525a, T-4525b
- **StoryPoints**: 3

## What
Зв'язки на детальну сторінку: зі списку «Локації» (§1.1 «Відкрити»), з картки візиту (§5.2 — посилання на локацію), з календаря. Стан loading (скелетони з токенів), empty (none даних локації), error (проекції недоступні) з retry — патерни T-4513. Бренд-аудит: без hex, з `@fade/ui`. Deep-link `/admin/locations/{code}` тримає обраний період у URL.



## Implementation plan

- `apps/api/src/locations/application/get-location-details.ts` — Входи зі списку/візиту/календаря ведуть на деталі.
- `apps/web/src/lib/api/location-staff.ts` — Стани loading/empty/error з retry без hex.
- `apps/web/src/lib/api/location-prices.ts` — Період у URL; e2e-навігація; pnpm docs:validate зелений.
- `apps/api/src/locations/application/get-location-details.spec.ts` — Proves: Входи зі списку/візиту/календаря ведуть на деталі.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/locations/application/get-location-details.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/locations/application/get-location-details.spec.ts` exit 0

## Why
Статистика і інфо марні без потрапляння на сторінку. Навігація з усіх точок входу (список, візит, календар) — зручність оператора; стабільні URL-стонови — під час огляду дня (T-4529).

## Sources
- `docs/admin-screens.md` §1.1 (список), §5.2 (картка візиту)
- `docs/ux-guidelines.md` §Стани; `docs/design-system.md` §Компоненти

## Done
- [ ] Входи зі списку/візиту/календаря ведуть на деталі
- [ ] Стани loading/empty/error з retry без hex
- [ ] Період у URL; e2e-навігація; `pnpm docs:validate` зелений

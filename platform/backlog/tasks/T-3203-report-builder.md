# T-3203 · Конструктор звітів

- **Stage**: M6 (phase 40) · **Tags**: backend, analytics · **Complexity**: middle · **Depends on**: T-3200
- **StoryPoints**: 12

## What
Конструктор звітів: drag-drop полів (dimensions/measures), фільтри, групи, сортування, візуалізація (таблиця/графік/півпільник), збереження шаблонів, доступ по ролях (T-2400), API для embedded.



## Implementation plan

- `apps/api/src/analytics/domain/kpi-report.ts` — Конструктор звітів: drag-drop полів (dimensions/measures), фільтри, групи, сортування, візуалізація (таблиця/графік/півпільник), збереження шаблонів, доступ по ролях, API для embedded.
- `apps/api/src/loyalty/application/calculate-loyalty-cost-report.use-case.ts` — Конструктор звітів: drag-drop полів (dimensions/measures), фільтри, групи, сортування, візуалізація (таблиця/графік/півпільник), збереження шаблонів, доступ по ролях, API для embedded.
- `apps/api/src/loyalty/application/calculate-loyalty-cost-report.spec.ts` — Proves: Конструктор звітів: drag-drop полів (dimensions/measures), фільтри, групи, сортування, візуалізація (таблиця/графік/півпільник), збереження шаблонів, доступ….

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/loyalty/application/calculate-loyalty-cost-report.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/loyalty/application/calculate-loyalty-cost-report.spec.ts` exit 0

## Why
Гнучкість без коду. Адміністратори створюють власні звіти. Embedded для клієнтів (B2B).

## Sources
- docs/report-builder.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі
- T-2400 (ролі)

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.

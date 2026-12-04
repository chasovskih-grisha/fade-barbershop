# T-800 · Аналітична панель (15/15)

- **Етап**: M5 (фаза 30) · **Теги**: analytics, frontend, backend · **Складність**: senior · **Залежності**: T-110, T-111
- **StoryPoints**: 15

## Що
Створити аналітичну панель: KPI (кількість записів, конверсія, доходи), фільтри за дату/локацію/барбер, дашборд в адмінці. Grafana/Chart.js, дані в реальному часі з бази.

## Навіщо
Бізнес-аналітика для прийняття рішень. Моніторинг KPI допомагає оптимізувати процеси і підвищити прибутковість.

## Джерела вимог
- ADR 0027 (аналітика)
- `analytics/README.md`
- Тестові дані від T-302

## Залежності
- T-800a (метрики)
- T-800b (візуалізація)

## Implementation plan

- `apps/web/src/lib/analytics.ts` — Carry out the work this task describes.
- `scripts/check-analytics-pii.mjs` — Carry out the work this task describes.
- `apps/mobile/src/lib/analytics.ts` — Carry out the work this task describes.
- `apps/web/src/lib/__tests__/analytics-acquisition.test.ts` — Proves: Carry out the work this task describes.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/analytics-acquisition.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/analytics-acquisition.test.ts` exit 0


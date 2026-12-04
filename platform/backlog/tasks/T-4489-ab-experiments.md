# T-4489 · A/B-експерименти продукту

- **Stage**: M6 (phase 40) · **Tags**: backend, marketing · **Complexity**: middle · **Depends on**: T-3800, T-041, T-274
- **StoryPoints**: 8

## What

Набір product-experiments поверх feature-flags (T-3800): варіанти відображення (банер T-4440, промо T-152, статус кроку флоу), сегментація аудиторії (T-4424/3000), розрахунок метрики (конверсія запису/покупки), час експерименту, автоматичний вибір переможця. Журнал експериментів з рішенням.



## Implementation plan

- `apps/web/src/lib/analytics/analytics-experiments.ts` — Контур експерименту (варіант/сегмент/метрика/час) і контроль.
- `apps/web/src/lib/analytics/analytics-experiments.test.ts` — Proves: Контур експерименту (варіант/сегмент/метрика/час) і контроль.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-experiments.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-experiments.test.ts` exit 0

## Why

Замість інтуїції — рішення на даних; без A/B промо/банерів змінюємо «на око», що повільно.

## Sources

- T-3800 (feature-flags), analytics README; canvas кампаний T-152; T-041/T-274

## Done

- [ ] Контур експерименту (варіант/сегмент/метрика/час) і контроль
- [ ] Авто-вибір переможця; редактор бачить значимість
- [ ] Експеримент не впливає на безпеку платежів (відключено для T-091)

## Risks

- [ ] **Дрейф вибірки**: гаусс-фолд — експерименти тільки read-шляхом, не критичні операції

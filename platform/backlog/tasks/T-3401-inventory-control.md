# T-3401 · Керування запасами

- **Stage**: M6 (phase 40) · **Tags**: backend, retail · **Complexity**: middle · **Depends on**: T-270, T-3400
- **StoryPoints**: 15

## What
Контроль запасів: min/max/reorder point по SKU/локації, alerts (email/push), терміни придатності (FIFO/FEFO), списання (злом/протерміновано/промо), інвентаризація (повна/циклічна), звіти збитків/маржі, серійні номери для професійної хімії.



## Implementation plan

- `apps/api/src/catalog/domain/inventory.ts` — Контроль запасів: min/max/reorder point по SKU/локації, alerts (email/push), терміни придатності (FIFO/FEFO), списання (злом/протерміновано/промо), інвентаризація (повна/циклічна), звіти збитків/маржі, серійні номери….
- `apps/api/src/catalog/domain/inventory-forecast.ts` — Контроль запасів: min/max/reorder point по SKU/локації, alerts (email/push), терміни придатності (FIFO/FEFO), списання (злом/протерміновано/промо), інвентаризація (повна/циклічна), звіти збитків/маржі, серійні номери….
- `apps/api/src/catalog/domain/inventory.spec.ts` — Proves: Контроль запасів: min/max/reorder point по SKU/локації, alerts (email/push), терміни придатності (FIFO/FEFO), списання (злом/протерміновано/промо),….

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/catalog/domain/inventory.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/catalog/domain/inventory.spec.ts` exit 0

## Why
Зменшення збитків. Якість сервісу (свіжий продукт). Фінансова точність. Комплаєнс.

## Sources
- docs/inventory-control.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.

# T-3303 · HR-процеси

- **Stage**: M6 (phase 40) · **Tags**: hr, backend · **Complexity**: middle · **Depends on**: T-3300, T-3301
- **StoryPoints**: 10

## What
Onboarding: чек-лист, documents, доступи, тренінг, бадді, перші 30/60/90 днів. Offboarding: звільнення, передача клієнтів, відкликання доступів, exit interview, остаточний розрахунок. Договори ГПХ/ТД, НДА, політики.



## Implementation plan

- `apps/api/src/automation/domain/workflow-conditions.ts` — Onboarding: чек-лист, documents, доступи, тренінг, бадді, перші 30/60/90 днів.
- `apps/api/src/automation/domain/workflow-rule-engine.ts` — Onboarding: чек-лист, documents, доступи, тренінг, бадді, перші 30/60/90 днів.
- `apps/api/src/automation/domain/workflow-rule-conditions.ts` — Onboarding: чек-лист, documents, доступи, тренінг, бадді, перші 30/60/90 днів.
- `apps/api/src/automation/domain/workflow-rule-engine.spec.ts` — Proves: Onboarding: чек-лист, documents, доступи, тренінг, бадді, перші 30/60/90 днів.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/automation/domain/workflow-rule-engine.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/automation/domain/workflow-rule-engine.spec.ts` exit 0

## Why
Структурований вхід/вихід. Комплаєнс. Збереження клієнтів при виході барбера.

## Sources
- docs/hr-workflows.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі
- Трудовий кодекс України

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.

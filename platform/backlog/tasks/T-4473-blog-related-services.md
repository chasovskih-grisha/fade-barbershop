# T-4473 · Блог: пов'язані послуги

- **Stage**: M5 (phase 10) · **Tags**: backend, content · **Complexity**: junior · **Depends on**: T-2300b
- **StoryPoints**: 3

## What

На сторінці статті (слот у T-2300b) з'являється блок «пов'язані послуги» з каталогу T-024. Редактор обирає послуги вручну; якщо не обрав — добір за спільним тегом. Ручний список завжди виграє і не дублюється автодобором. CTA веде на канонічну сторінку послуги, не вигадує новий параметр флоу запису. Поле id послуг живе в цьому слайсі, не в моделі T-2300a.



## Implementation plan

- `apps/api/src/catalog/application/list-services.ts` — Блок пов'язаних послуг (ручний + авто-тег) на пості.
- `apps/api/src/catalog/application/services.fakes.ts` — CTA веде на сторону послуги з попереднім вибором.
- `apps/api/src/catalog/application/services-errors.ts` — Юніт-тест автопідбору тегів.
- `apps/api/src/catalog/application/services.spec.ts` — Proves: Блок пов'язаних послуг (ручний + авто-тег) на пості.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/catalog/application/services.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/catalog/application/services.spec.ts` exit 0

## Why

Блог реалізує корисність, а не продає; блок «продовжити запис» — найлояльніший cross-sell.

## Sources

- content README; T-2300 (блог, Slice b), T-024 (каталог), web-screens.md

## Done

- [ ] Блок пов'язаних послуг (ручний + авто-тег) на пості
- [ ] CTA веде на сторону послуги з попереднім вибором
- [ ] Юніт-тест автопідбору тегів

## Risks

- [ ] **Дублі тегів**: автопідбір не перекриває ручний вибір (пріоритет ручний)

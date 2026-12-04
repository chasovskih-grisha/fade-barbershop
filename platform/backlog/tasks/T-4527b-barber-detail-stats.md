# T-4527b · Статистика барбера (4/8)

- **Stage**: M3 (phase 14) · **Tags**: frontend, analytics · **Complexity**: middle · **Depends on**: T-110, T-4527a
- **StoryPoints**: 4

## What
Блок статистики барбера з проекцій T-110: візитів за період, виручка, середній чек, засадженість крісла (хвилини у робочий час), no-show rate його слотів. Розтин: таблиця «Візити» (детalizований список, картка §5.2), графік «часи пік» (коли найбільше записів), порівняння з середнім по мережі (опційно). KPI-картки з патерном T-111.



## Implementation plan

- `apps/web/src/lib/api/barber-onsite.ts` — Статистика з T-110 фільтром за барбером; розтин по візитах.
- `apps/web/src/lib/api/barber-day-money.ts` — Часи пік; empty-стан; юніт на агрегації.
- `apps/web/src/lib/api/barber-visibility.ts` — e2e; pnpm docs:validate зелений.
- `apps/web/src/lib/api/__tests__/barbers-by-studio.test.ts` — Proves: Статистика з T-110 фільтром за барбером; розтин по візитах.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/api/__tests__/barbers-by-studio.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/api/__tests__/barbers-by-studio.test.ts` exit 0

## Why
Власнику потрібен чіткий «хто приносить виручку, чи завантажений барбер, чи в нього багато no-show». Це основа рішень про підвищення, розклад і мотивацію. Розмежування з T-3202 (самодашборд): тут дані для власника, там — для барбера.

## Sources
- `docs/admin-screens.md` §8 (KPI по барберах), §5.2 (картка візиту)
- `backlog/tasks/T-110` (проекції), `T-111` (патерн)

## Done
- [ ] Статистика з T-110 фільтром за барбером; розтин по візитах
- [ ] Часи пік; empty-стан; юніт на агрегації
- [ ] e2e; `pnpm docs:validate` зелений

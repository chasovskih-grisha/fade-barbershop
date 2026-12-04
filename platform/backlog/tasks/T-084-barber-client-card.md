# T-084 · Картка клієнта барбера (візити/вподобання/нотатки)

- **Stage**: M2 (phase 7) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-060, T-082
- **StoryPoints**: 5

## What

`barber-screens.md` §4.3: компактний блок у візиті → повна картка (сегменти Візити/Вподобання/Нотатки); історія **лише у цього барбера**, вподобання read-only, нотатки з авторством (видно барберу і адміну, не клієнту). Вхід тільки з візитів барбера — без пошуку клієнтів (мінімум персональних даних).

## Implementation plan

- `apps/web/src/lib/api/barber-onsite.ts` — Картка працює з barber-scope доступом.
- `apps/web/src/lib/api/barber-day-money.ts` — Нотатки синхронізовані з адмінською моделлю.
- `apps/web/src/lib/api/barber-visibility.ts` — Нотатки синхронізовані з адмінською моделлю.
- `apps/web/src/lib/api/__tests__/barbers-by-studio.test.ts` — Proves: Картка працює з barber-scope доступом.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/api/__tests__/barbers-by-studio.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/api/__tests__/barbers-by-studio.test.ts` exit 0

## Sources

- `MNG-ADM-16`-семантика для барбера; `barber-screens.md` §4.3; crm README

## Done

- [ ] Картка працює з barber-scope доступом
- [ ] Нотатки синхронізовані з адмінською моделлю

## Risks

- [ ] **Міграції**: зміна схеми ламає існуючі дані — migration з backfill-планом
- [ ] **Події домену**: підписки ідемпотентні (патерн ADR 0009/0016)


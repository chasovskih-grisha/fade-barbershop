# T-082 · Оболонка барбера: календар дня/тижня

- **Stage**: M2 (phase 7) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-070 (оболонка, інша роль)
- **StoryPoints**: 5

## What

Група `(barber)` в Expo (`barber-screens.md` §2–3): календар дня (таймлайн 15 хв, «Очікують підтвердження», крісла X/2, FAB walk-in — гейт фази 15, мініатюра референсу + іконка коментаря), тиждень (агрегат). Лише свої візити; pull-to-refresh + авто-оновлення; push відкриває картку візиту.

## Implementation plan

- `apps/web/src/lib/api/barber-onsite.ts` — Календар дня/тижня з даними scheduling.
- `apps/web/src/lib/api/barber-day-money.ts` — Push-переходи на картку візиту.
- `apps/web/src/lib/api/barber-visibility.ts` — Push-переходи на картку візиту.
- `apps/web/src/lib/api/__tests__/barbers-by-studio.test.ts` — Proves: Календар дня/тижня з даними scheduling.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/api/__tests__/barbers-by-studio.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/api/__tests__/barbers-by-studio.test.ts` exit 0

## Sources

- `barber-screens.md` §1–3; REF-BARBER-03; roadmap phase 7

## Done

- [ ] Календар дня/тижня з даними `scheduling`
- [ ] Push-переходи на картку візиту

## Risks

- [ ] **Міграції**: зміна схеми ламає існуючі дані — migration з backfill-планом
- [ ] **Події домену**: підписки ідемпотентні (патерн ADR 0009/0016)


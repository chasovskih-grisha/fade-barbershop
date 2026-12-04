# T-4524b · Bulk-вибір і групові дії (4/8)

- **Stage**: M1 (phase 4) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-4524a, T-042, T-4474 (скасування з причиною)
- **StoryPoints**: 4

## What
Мультивибір записів у календарі (Ctrl/Shift/гонитви, чекбокс «усі» на виді) → панель групових дій: перенести (спільний target-день/барбер), скасувати (одна причина для групи, T-4474), змінити статус («підтверджено/очікує»), надіслати нагадування. Дії з bulk ідуть чергою з підтвердженням кількістю; часткові збої (якийсь запис не можна) показуються списком причин. Клавіатурний доступ (фокус-рух на стрілках, Enter на групу). Дизайн з токенів, без hex.



## Implementation plan

- `apps/web/src/lib/calendar-links.ts` — Мультивибір + панель групових дій; часткові збої списком.
- `apps/admin/src/app/calendar/CalendarToolbar.tsx` — Перенесення/скасування/статус/нагадування bulk працюють.
- `apps/admin/src/app/calendar/useAdminCalendar.ts` — Клавіатура; e2e; pnpm docs:validate зелений.
- `apps/web/src/lib/__tests__/calendar-links.test.ts` — Proves: Мультивибір + панель групових дій; часткові збої списком.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/calendar-links.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/calendar-links.test.ts` exit 0

## Why
Масові дії (закриття точки, хворий барбер, зміна графіка) зараз вимагають обходити кожен запис. Bulk скорочує час рецепції та знижує ризик пропустити запис; логіка перевикористовує lifecycle-команди T-042 без нових інваріантів.

## Sources
- `docs/admin-screens.md` §5 (календар); T-4474 (скасування з причиною)
- `backlog/tasks/T-042` (статуси)
- `docs/design-system.md` §Компоненти; `docs/ux-guidelines.md` §Доступність

## Done
- [ ] Мультивибір + панель групових дій; часткові збої списком
- [ ] Перенесення/скасування/статус/нагадування bulk працюють
- [ ] Клавіатура; e2e; `pnpm docs:validate` зелений

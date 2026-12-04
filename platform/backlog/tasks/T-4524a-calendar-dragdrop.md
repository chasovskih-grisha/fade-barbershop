# T-4524a · drag&drop перенесення запису (4/8)

- **Stage**: M1 (phase 4) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-045, T-042, T-4520b
- **StoryPoints**: 4

## What
Перетягування запиту зі слота на слот у календарі мережі: drag-джерело (картка), цілі (слоти відповідного барбера/дня), анотація недоступних цілей (зайнято, робочий день закрито, не вміщується тривалість — по T-4520b). На дроп → `Appointment.reschedule` з тими самими валідаціями, що у флоу; конфлікт (слот зайнятий між дропом і підтвердженням) → повідомити і показати вільні альтернативи. Анімації поважають `prefers-reduced-motion` (T-4510c).



## Implementation plan

- `apps/web/src/lib/calendar-links.ts` — drag&drop з валідаціями слотів; анотації недоступних цілей.
- `apps/admin/src/app/calendar/CalendarToolbar.tsx` — Конфлікт-стан при конкурентному зайнятті.
- `apps/admin/src/app/calendar/useAdminCalendar.ts` — e2e-тест; pnpm docs:validate зелений.
- `apps/web/src/lib/__tests__/calendar-links.test.ts` — Proves: drag&drop з валідаціями слотів; анотації недоступних цілей.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/calendar-links.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/calendar-links.test.ts` exit 0

## Why
Перенесення зараз — відкрити картку, знайти «перенести», вибрати новий час; drag&drop скорочує до двох рухів мишки. Найчастіший операційний кейс рецепції (перенос на прохання клієнта, зсув дня барбера).

## Sources
- `docs/admin-screens.md` §5 (календар)
- `backlog/tasks/T-042` (reschedule-команда)
- `docs/ux-guidelines.md` §Доступність; T-4510c (reduced-motion)

## Done
- [ ] drag&drop з валідаціями слотів; анотації недоступних цілей
- [ ] Конфлікт-стан при конкурентному зайнятті
- [ ] e2e-тест; `pnpm docs:validate` зелений

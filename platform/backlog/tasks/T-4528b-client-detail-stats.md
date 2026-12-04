# T-4528b · Статистика клієнта (4/8)

- **Stage**: M3 (phase 14) · **Tags**: frontend, analytics · **Complexity**: middle · **Depends on**: T-110, T-060, T-4528a
- **StoryPoints**: 4

## What
Блок статистики клієнта: візитів усього, сума витрат (LTV-наближення з billing/проекцій), середній чек, частота (візитів/місяць), середній інтервал між візитами, кількість no-show і скасувань, улюблений барбер і послуга (топ з історії), останній візит. Всі значення — з наявних даних CRM+analytics (без нових проекцій). Секційна картка з KPI-патерном T-111.



## Implementation plan

- `apps/admin/src/app/services/use-service-detail.ts` — Статистика клієнта з CRM+analytics (витрати, чек, частота, no-show, улюблені).
- `apps/admin/src/app/services/use-service-detail.test.ts` — Proves: Статистика клієнта з CRM+analytics (витрати, чек, частота, no-show, улюблені).

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/services/use-service-detail.test.ts`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/services/use-service-detail.test.ts` exit 0

## Why
Дає відповідь «наскільки цінний клієнт»: хто генирить виручку, хто часто no-show (під обмеження). Вихідні дані для сегментації win-back (M4) і повного LTV-модуля (T-3201, M6). Власник бачить клієнта не як рядок в CRM, а як економічну одиницю.

> **Спільний агрегат із T-4606b:** підсумки списку клієнтів рахуються з тієї самої клієнтської проєкції «клієнт × період»; власник реалізації — **T-4606b** (список §6.1), ця задача її **читає**, а не заводить другу — інакше числа на списку й картці розійдуться.

## Sources
- `docs/admin-screens.md` §6.2 (картка), §8 (KPI)
- `backlog/tasks/T-110` (проекції), `T-060` (CRM), `T-3201` (межа: повний LTV/когорти — M6)
- `docs/engineering-principles.md` (приватність: агрегати коректні, персональні дані не витікають)

## Done
- [ ] Статистика клієнта з CRM+analytics (витрати, чек, частота, no-show, улюблені)
- [ ] Коректні агрегати по конкретному клієнту; приватність даних
- [ ] e2e; `pnpm docs:validate` зелений

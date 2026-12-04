# T-4529 · Детальна сторінка дня (календар + підсумки)

- **Stage**: M3 (phase 14) · **Tags**: frontend, analytics · **Complexity**: middle · **Depends on**: T-045, T-110, T-4522, T-4524
- **StoryPoints**: 8

## What

Сторінка **дня** (`/admin/day/{yyyy-mm-dd}[?location=]`): таймлайн візитів по барберах (як §5.1, день), блоки підсумків дня: кількість записів, виручка дня (з проекцій T-110), завантаженість крісел, no-show/walk-in/скасування за день, топ-барбери дня; часовий проміжок з особливими датами (T-4414) і time-block (T-4420). Dії: перейти на T-4524 (перенесення, bulk) та картку візиту §5.2. Лінк на локацію T-4525. Копіювання дня як шаблону — поза v1 (полегшує T-4523 тижня, див. прогалини).



## Implementation plan

- `apps/web/src/lib/api/barber-day-money.ts` — Роут дня; таймлайн по барберах з фільтром локації.
- `apps/admin/src/app/services/use-service-detail.ts` — Підсумки дня з T-110; особливі дати/time-block видимі.
- `apps/api/src/payment/application/barber-day-money.spec.ts` — Proves: Роут дня; таймлайн по барберах з фільтром локації.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/payment/application/barber-day-money.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/payment/application/barber-day-money.spec.ts` exit 0

## Why

Після календаря (T-045) і продуктивності (T-4524) бракує «зведення конкретного дня»: власник має бачити план точки на конкретну дату і як він виповнився (виручка, no-show). Це зв'язка операційного дня і аналітики. Детальна сторінка дня — одиниця планування, про яку питають оператори щодня.

## Sources

- `docs/admin-screens.md` §5 (календар), §8 (KPI), §5.2 (картка візиту)
- `backlog/tasks/T-110` (проекції), `T-4524` (перенесення/bulk), `T-4522` (слот-політики: буфер/горизонт впливають на день)
- `docs/design-system.md` §Компоненти; `docs/ux-guidelines.md` §Стани

## Done

- [ ] Роут дня; таймлайн по барберах з фільтром локації
- [ ] Підсумки дня з T-110; особливі дати/time-block видимі
- [ ] Переходи на T-4524 і картку візиту; стани loading/empty/error; без hex; `pnpm docs:validate` зелений

## Risks

- [ ] Взаємодія з T-4522/T-4520b: день рахує сумарні тривалості і буфер — підсумки беруть реальні слоти, не ідеальну сітку

## Розбивка (слайси, 8 SP)

1. **T-4529a · Таймлайн дня** *(middle, 4 SP)* — по барберах, особливі дати/time-block, переходи.
2. **T-4529b · Підсумки дня** *(middle, 4 SP)* — виручка, завантаженість, no-show/walk-in, топ-барбери.

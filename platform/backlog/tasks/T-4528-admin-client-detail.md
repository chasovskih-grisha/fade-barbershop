# T-4528 · Детальна сторінка клієнта (картка + статистика)

- **Stage**: M3 (phase 14) · **Tags**: frontend, analytics · **Complexity**: middle · **Depends on**: T-110, T-032, T-060, T-4507
- **StoryPoints**: 8

## What

Повноцінна сторінка `/admin/clients/{id}` (розвиток картки §6.2): профіль (ім'я, телефон, контакти, VIP), вподобання, нотатки, лояльність (X/7, корекція), відгуки, рефералка — блоки з §6.2; **додатково статистика**: візитів усього, сума витрат (LTV-наближення з billing), середній чек, частота візитів, no-show/скасування кількість, улюблений барбер/послуга, останній візит, середній інтервал. Дії: «Записати», «Add до черги», «Написати», «Історія комунікацій».



## Implementation plan

- `apps/admin/src/app/services/use-service-detail.ts` — Сторінка /admin/clients/{id} з блоками §6.2.
- `apps/admin/src/app/services/use-service-detail.test.ts` — Proves: Сторінка /admin/clients/{id} з блоками §6.2.

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/services/use-service-detail.test.ts`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/services/use-service-detail.test.ts` exit 0

## Why

Картка §6.2 показує історію, але без агрегатів: власник не бачить цінність клієнта (скільки витратив, як часто ходить, чи no-show). Це база для сегментації (T-3201, M6) і для win-back на M4. Статистика береться з наявних проекцій і CRM, нічого нового в домені не вводить.

## Sources

- `docs/admin-screens.md` §6 (клієнти: список §6.1, картка §6.2)
- `backlog/tasks/T-110` (проекції), `T-060` (CRM), `T-032` (кабінет клієнта)
- `docs/design-system.md` §Компоненти; `docs/ux-guidelines.md` §Стани

## Done

- [ ] Сторінка /admin/clients/{id} з блоками §6.2
- [ ] Статистика клієнта з проекцій/CRM (витрати, чек, частота, no-show, улюблені)
- [ ] Стани loading/empty/error; без hex; `pnpm docs:validate` зелений

## Risks

- [ ] Конфіденційність: нотатки не показуються клієнту; статистика лише для admin (персональні дані — personal-data.md)

## Розбивка (слайси, 8 SP)

1. **T-4528a · Картка клієнта, блоки §6.2** *(middle, 4 SP)* — профіль, вподобання, нотатки, лояльність, відгуки, рефералка.
2. **T-4528b · Статистика клієнта** *(middle, 4 SP)* — LTV-наближення, чек, частота, no-show, улюблені.

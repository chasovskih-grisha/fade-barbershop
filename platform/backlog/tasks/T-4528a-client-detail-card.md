# T-4528a · Картка клієнта, блоки §6.2 (4/8)

- **Stage**: M3 (phase 14) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-060, T-032, T-4507
- **StoryPoints**: 4

## What
Сторінка з розвитку картки §6.2: профіль (ім'я, телефон, контакти, VIP), вподобання (Preference — показ і редагування, crm), історія візитів (дата/локація/барбер/послуга/ціна/статус), нотатки (службові, не клієнту), лояльність (прогрес X/7, корекція з причиною), відгуки (усі/мої), рефералка (код, запрошені, винагороди). Дії: «Записати», «Add до черги», «Написати». Коректний стан відсутності даних.



## Implementation plan

- `apps/admin/src/app/services/use-service-detail.ts` — Сторінка з усіма блоками §6.2; переходи на виправлення.
- `apps/admin/src/app/services/use-service-detail.test.ts` — Proves: Сторінка з усіма блоками §6.2; переходи на виправлення.

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/services/use-service-detail.test.ts`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/services/use-service-detail.test.ts` exit 0

## Why
Це контекст клієнта: власник має бачити історію відносин. Винесено окремо, бо споживає CRM-таски (T-060) і кабінет (T-032) — контекст формується на M2/M3, а статистика (T-4528b) додається поверх. Стати ocнову — без неї плитоспостерігати за ефективністю клієнта неможливо.

## Sources
- `docs/admin-screens.md` §6.2 (картка), §6.1 (список)
- `backlog/tasks/T-060` (CRM-агрегати), `T-142` (лояльність végétal)
- `docs/design-system.md` §Компоненти

## Done
- [ ] Сторінка з усіма блоками §6.2; переходи на виправлення
- [ ] Нотатки приховані від клієнта (серверно)
- [ ] Стани empty; e2e; `pnpm docs:validate` зелений

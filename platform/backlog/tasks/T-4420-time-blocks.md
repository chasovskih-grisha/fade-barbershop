# T-4420 · Блокування часу (time-block) адміном

- **Stage**: M1 (phase 4) · **Tags**: backend · **Complexity**: middle · **Depends on**: T-040, T-023
- **StoryPoints**: 5

## What

`TimeBlock` на барбера/крісло: період поза графіком (обід, тренінг, зйомка) з причиною; блок не генерує слотів, вже заплановані записи у блоці — повідомлення клієнту і опція переносу (патерн T-4414). Календар показує блок кольором; обмеження: блок не менший за мін. інтервал слота.



## Implementation plan

- `apps/api/src/scheduling/domain/time-block.ts` — TimeBlock з перевіркою перекриття з графіком і валідацією мінімуму.
- `apps/api/src/notifications/application/primitives/email-blocks.ts` — Записи в блоці переходять у «перенести?»; повідомлення надсилаються.
- `apps/api/src/content/domain/seo-block.ts` — Редагування в календарі адмінки (клік/тягни).
- `apps/api/src/scheduling/domain/time-block.spec.ts` — Proves: TimeBlock з перевіркою перекриття з графіком і валідацією мінімуму.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/time-block.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/time-block.spec.ts` exit 0

## Why

Оператору треба прибрати «вікно» без сенсу графіка; без TimeBlock йому пропонували б «видаляти шаблони» (T-023), що створює дірки в даних.

## Sources

- scheduled README; admin-screens.md §5; booking-flow (слоти з блоків не показуються)

## Done

- [ ] `TimeBlock` з перевіркою перекриття з графіком і валідацією мінімуму
- [ ] Записи в блоці переходять у «перенести?»; повідомлення надсилаються
- [ ] Редагування в календарі адмінки (клік/тягни)

## Risks

- [ ] **Несинхрон блок ↔ бронь**: зміна блоку під час відкритих броней — серійність подій і тест-Scenario «блок настав під час бронювання»

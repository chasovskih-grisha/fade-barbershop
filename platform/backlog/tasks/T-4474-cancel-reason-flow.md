# T-4474 · Скасування: підтвердження + причина (адмін-флоу)

- **Stage**: M5 (phase 10) · **Tags**: backend, scheduling, analytics · **Complexity**: junior · **Depends on**: T-042, T-4418
- **StoryPoints**: 3

## What

У флоюскасування адміном: обов'язкова причина (клієнт просить / салон / графік / технічне), шаблон повідомлення з позначенням причини (T-4418 стиль), підтвердження перед дією. Логи причин — у звіт «аналіз скасувань» (T-112 споживач).



## Implementation plan

- `apps/api/src/scheduling/infrastructure/prisma-cancellation-reason.repository.ts` — Причина скасування обов'язкова для адміна; шаблон повідомлення.
- `apps/api/src/payment/application/barber-cancel-settlement.ports.ts` — Логи причин у події, розділ «аналіз».
- `apps/api/src/scheduling/infrastructure/client-cancel.controller.ts` — Юніт-тест статусів і зворотних дій.
- `apps/api/src/scheduling/infrastructure/prisma-cancellation-reason.repository.spec.ts` — Proves: Причина скасування обов'язкова для адміна; шаблон повідомлення.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/infrastructure/prisma-cancellation-reason.repository.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/infrastructure/prisma-cancellation-reason.repository.spec.ts` exit 0

## Why

«Чому скасували» — ключова метрика; без причини запис скасовано довільно, і аналітика не побачить закономірність.

## Sources

- scheduling README; admin-screens.md §5; T-042 (зміни стану), T-4418 (посилання керування)

## Done

- [ ] Причина скасування обов'язкова для адміна; шаблон повідомлення
- [ ] Логи причин у події (T-042), розділ «аналіз» (T-112)
- [ ] Юніт-тест статусів і зворотних дій

## Risks

- [ ] **Зайва причина**: скасування графіком (T-4414) позначається типом автоматично, не ручним заповненням

# T-4451 · Відгуки: відповідь адміна + статус «опрацьовано»

- **Stage**: M4 (phase 8) · **Tags**: backend, crm · **Complexity**: junior · **Depends on**: T-151, T-240
- **StoryPoints**: 3

## What

Редактор відгуків (T-151): відповідь на відгук (публічна від адміна), перемикання статусу (новий/опрацьований/архів), прив'язка до візиту/клієнта, список «неопрацьовані» для підтримки. Передача на T-240 (демо на вебі).



## Implementation plan

- `apps/api/src/reputation/domain/verified-review.ts` — Відповідь + статуси в адмінці; список «неопрацьовані».
- `apps/api/src/feedback-surfaces/review-processing.policy.ts` — Прив'язка відповіді до відгуку в демо.
- `apps/api/src/feedback-surfaces/review-processing.service.ts` — Тест SLA-переходу статусів.
- `apps/api/src/reputation/domain/verified-review-submission.spec.ts` — Proves: Відповідь + статуси в адмінці; список «неопрацьовані».

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/reputation/domain/verified-review-submission.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/reputation/domain/verified-review-submission.spec.ts` exit 0

## Why

Відгук 1★ без реакції — маркетинговий збиток; статус «опрацьовано» показує охоплення в звітах (SLA).

## Sources

- feedback README; admin-screens.md (відгуки); FDB-* (AC); T-240 (демо відгуків на вітрині)

## Done

- [ ] Відповідь + статуси в адмінці; список «неопрацьовані»
- [ ] Прив'язка відповіді до відгуку в демо (T-240 see)
- [ ] Тест SLA-переходу статусів

## Risks

- [ ] **Повторна відповідь**: у відповіді на відповідь клієнт = новий потік (сповіщення)

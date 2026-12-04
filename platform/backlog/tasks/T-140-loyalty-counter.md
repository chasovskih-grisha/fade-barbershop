# T-140 · Лічильник лояльності: підписка на AppointmentCompleted

- **Stage**: M4 (phase 11A — слайс v1 за рішенням) · **Tags**: backend · **Complexity**: middle · **Depends on**: T-042
- **StoryPoints**: 5

## What

Частина A (ADR 0009): підписка `loyalty` на `AppointmentCompleted` через outbox, ідемпотентність по `AppointmentId`, `counter += 1` за **всі завершені візити** (LYL-001 — без класифікації послуг; партія = +1 по нозі батька, PARTY-010), на 6/7 → `FreeVisitGranted` → push (LYL-MOB-02, гейт фази 7). Порог T снепшотиться (адмін-налаштування LYL-ADM-01).

## Implementation plan

- `apps/api/src/loyalty/application/adjust-loyalty-counter.use-case.ts` — Лічильник коректний при повторній доставці подій.
- `apps/api/src/loyalty/loyalty.module.ts` — Прогрес X/7 видно на поверхнях.
- `apps/api/src/loyalty/loyalty.service.ts` — Прогрес X/7 видно на поверхнях.
- `apps/api/src/loyalty/application/cashback.spec.ts` — Proves: Лічильник коректний при повторній доставці подій.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/loyalty/application/cashback.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/loyalty/application/cashback.spec.ts` exit 0

## Sources

- `LYL-001/002`, `LYL-ADM-01`; **ADR 0009** (ідемпотентність, журнал оброблених подій)

## Done

- [ ] Лічильник коректний при повторній доставці подій
- [ ] Прогрес X/7 видно на поверхнях (T-142)

## Risks

- [ ] **Лічильник**: рахуються всі завершені візити (ADR 0009); скидання — тест-кейси


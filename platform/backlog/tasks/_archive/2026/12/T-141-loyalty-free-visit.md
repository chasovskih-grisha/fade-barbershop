# T-141 · Безкоштовний візит: право, FinalPrice 0, без чека

- **Stage**: M4 (phase 11B) · **Tags**: backend · **Complexity**: middle · **Depends on**: T-090, T-140
- **StoryPoints**: 5

## What

Частина B: запис 7-го візиту → перевірка права → `FreeVisitApplied` → `FinalPrice = 0` (LYL-004) → **без `Payment` і без чека** (PAY-003 + інваріант billing README); підтвердження одразу при записі; завершення → `FreeVisitUsed`, counter = 0; право зберігається при скасуванні (LYL-005/006). Облік для бухгалтера — AC 05 (LYL-007).

## Sources

- `LYL-003…007`; **ADR 0009 §2**; README `billing` (ComplimentaryVisit)

## Done

- [ ] 7-й візит проходить без оплати і чека; лічильник скидається
- [ ] Гонки з скасуванням покриті тестами

## Review (2026-11-29)

`apply-free-visit.use-case.ts` is in the tree and `loyalty-handlers.spec.ts` covers it; the spec stays green with the handler restored, and the racing-cancel criterion needs the cancel path under test too.

## Implementation plan

- `apps/api/src/loyalty/domain/client-loyalty-state.ts` — remembers which appointment holds the granted free visit and releases it on cancel (LYL-005/006).
- `apps/api/src/loyalty/domain/loyalty-events.ts` — adds `FreeVisitReleased` so the cancellation is visible to the outbox.
- `apps/api/src/loyalty/application/release-free-visit.use-case.ts` — handler that saves the restored right and publishes the event.
- `apps/api/src/loyalty/application/loyalty-handlers.spec.ts` — covers a cancel for the holder, a duplicate cancel, and a cancel for another appointment.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/loyalty/application/loyalty-handlers.spec.ts`

## Risks

- [ ] **Безкоштовний візит без чека** (LYL-007, Закон №265): фіскалізація через `full_discount_promo` — PAY-003/DSC-013

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/loyalty/application/loyalty-handlers.spec.ts` exit 0

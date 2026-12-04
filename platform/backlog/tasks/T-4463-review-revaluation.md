# T-4463 · Відгук: повторна оцінка (закритий цикл)

- **Stage**: M4 (phase 8) · **Tags**: backend, feedback · **Complexity**: junior · **Depends on**: T-151, T-240
- **StoryPoints**: 3

## What

Після надісланого відгуку низької оцінки — ланцюг: клиент може «покращити оцінку» (редагування), відповідь адміна (T-4451) активує повторне питання; стан «закрито» фіксується, у випадку 4-5★ — публічний демо-запис (T-240) з перевіркою (не згрублений текст).



## Implementation plan

- `apps/api/src/feedback-surfaces/review-revaluation.policy.ts` — Повторна оцінка/редагування відгуку; стан «закрито».
- `apps/api/src/feedback-surfaces/review-revaluation.service.ts` — Демо-запис на 4-5★ показується лише після перевірки (модерація).
- `apps/api/src/feedback-surfaces/infrastructure/prisma-review-revaluation.repository.ts` — Логіка «не питаємо двічі поспіль низьку» в тесті.
- `apps/api/src/feedback-surfaces/review-revaluation.spec.ts` — Proves: Повторна оцінка/редагування відгуку; стан «закрито».

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/feedback-surfaces/review-revaluation.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/feedback-surfaces/review-revaluation.spec.ts` exit 0

## Why

Негатив відгуку без реакції втрачає лояльність; закритий цикл (ніби зворотного зв'язку роботодавцю) повертає довіру.

## Sources

- feedback README; FDB-* (AC); T-151 (відгуки), T-240 (демо), T-4451 (відповіді)

## Done

- [ ] Повторна оцінка/редагування відгуку; стан «закрито»
- [ ] Демо-запис на 4-5★ показується лише після перевірки (модерація)
- [ ] Логіка «не питаємо двічі поспіль низьку» в тесті

## Risks

- [ ] **Фрод оцінок**: скидання на 5★ без реальної покупки — модерація (оператор)

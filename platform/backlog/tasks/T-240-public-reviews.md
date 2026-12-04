# T-240 · Публічні відгуки: згода, модерація, /reviews

- **Stage**: M5 (phase 25) · **Tags**: backend · **Complexity**: middle · **Depends on**: T-150, T-030
- **StoryPoints**: 5

## What

PUB-001…008: активує FDB-006 — публікація приватних відгуків на сайті за **згодою клієнта** (FDB-WEB-05) і **default-deny модерацією**; редагування → назад у модерацію (PUB-002); поріг агрегатів і перемикач (PUB-ADM-03); `/reviews` + відгуки на сторінках барберів/локацій, бейдж «Підтверджений візит», SEO-розмітка (PUB-WEB-04); знімає відкладене обмеження рейтингу (phase 25 — PUB-WEB-02); публічні фото — копія (ADR 0015 §3).

## Implementation plan

- `apps/api/scripts/seed/reviews.ts` — Публікація тільки зі згодою і після модерації.
- `apps/api/scripts/seed/data-reviews.ts` — Рейтинг барбера з'являється на сайті.
- `apps/web/src/lib/api/reviews.ts` — Рейтинг барбера з'являється на сайті.
- `apps/web/src/lib/api/__tests__/reviews.test.ts` — Proves: Публікація тільки зі згодою і після модерації.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/api/__tests__/reviews.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/api/__tests__/reviews.test.ts` exit 0

## Sources

- `PUB-001…008`, `PUB-WEB/ADM-01…05`; `21-public-reviews.md`

## Done

- [ ] Публікація тільки зі згодою і після модерації
- [ ] Рейтинг барбера з'являється на сайті

## Risks

- [ ] **Модерація**: публікація з черги, не автоматом
- [ ] **Відповідь бізнесу**: без персональних даних


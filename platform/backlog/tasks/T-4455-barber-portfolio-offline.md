# T-4455 · Барбер публікує до/після в офлайні

- **Stage**: M4 (phase 8) · **Tags**: backend, barber-app, portfolio · **Complexity**: junior · **Depends on**: T-190, T-4437, T-100
- **StoryPoints**: 3

## What

У барберському додатку — екран «Портфоліо» з фото-потоками прав: додавати до/після зі свого пристрою (не лише з AI), категорія (стрижка/борода), tags, перегляд превью, право на публікацію (кероване адміном), статус модерації (на модерації/публічний/відхилено). Діє правило «реальні фото клієнта зі згоди».



## Implementation plan

- `apps/api/src/identity/domain/barber-photo.ts` — Екран фото до/після (Add/tags/статус) у барбер-додатку.
- `apps/api/src/booking/domain/barber-affinity.ts` — Модерація адміном і право публікації (role).
- `apps/api/src/portfolio/domain/portfolio-item.ts` — Згода клієнта фіксується при прив'язці фото (журнал).
- `apps/api/src/portfolio/domain/portfolio-item.spec.ts` — Proves: Екран фото до/після (Add/tags/статус) у барбер-додатку.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/portfolio/domain/portfolio-item.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/portfolio/domain/portfolio-item.spec.ts` exit 0

## Why

Кращі майстри — портфоліо; фото-керування з пристрою (T-190 стриманий, опинилось, що активно схильні публікувати) розвиває соціальний капітал.

## Sources

- barber-screens.md; portfolio README; T-190/100, T-4437 (підтверджені AI); правила згоди клієнта

## Done

- [ ] Екран фото до/після (Add/tags/статус) у барбер-додатку
- [ ] Модерація адміном і право публікації (role)
- [ ] Згода клієнта фіксується при прив'язці фото (журнал)

## Risks

- [ ] **Незаконне фото**: публікація без згоди клієнта — журнал згоди + можливість швидко прибрати з дошки

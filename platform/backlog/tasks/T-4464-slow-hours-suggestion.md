# T-4464 · Слабкі години: операторська підказка

- **Stage**: M4 (phase 8) · **Tags**: backend, analytics, crm · **Complexity**: middle · **Depends on**: T-111, T-152
- **StoryPoints**: 5

## What

Аналітика для оператора: вільні слоти по днях/годинах за 2 тижні (з T-061), виявлення «слабких вікон» (заповненість < X%), пропозиція дії (промо-кампанія T-152, зсув графіка T-4415, нагадування «день ще вільний» клієнтам T-080). Алерт «слабка година — чому не кампанія?».



## Implementation plan

- `apps/api/src/analytics/domain/slow-hours.ts` — Аналітика вільних годин/днів з порогом заповненості.
- `apps/api/src/analytics/application/get-slow-hours.ts` — Підказка дії (промо/змах графіка/сповіщення) з прев'ю.
- `apps/api/src/analytics/infrastructure/prisma-slow-hours.source.ts` — Оновлення даних не блокують календар (read-модель).
- `apps/api/src/analytics/application/slow-hours.spec.ts` — Proves: Аналітика вільних годин/днів з порогом заповненості.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/analytics/application/slow-hours.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/analytics/application/slow-hours.spec.ts` exit 0

## Why

Замовник не бачить заповненість, поки не поламав графік; analytics (T-111) вже є — треба робоча підказка, а не звіт PDF.

## Sources

- analytics README; admin-screens.md §8; T-111 (вітрина аналітики), T-152 (кампании)

## Done

- [ ] Аналітика вільних годин/днів з порогом заповненості
- [ ] Підказка дії (промо/змах графіка/сповіщення) з прев'ю
- [ ] Оновлення даних не блокують календар (read-модель)

## Risks

- [ ] **Помилкова ціль**: заповненість без ML не враховує сезонність — поріг конфігурується, не hardcode

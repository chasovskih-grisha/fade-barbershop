# T-4467 · AggregateRating-віджет

- **Stage**: M5 (phase 10) · **Tags**: backend, cache · **Complexity**: junior · **Depends on**: T-240, T-260
- **StoryPoints**: 5

## What

Загальний рейтинг салону (середня оцінка, кількість відгуків) з відгуків (T-240): структуровані дані (AggregateRating/JSON-LD) на головній і сторінках локацій, кешований розрахунок (не на кожний запит), поріг відгуків для показу в снипеті (мінімум 3), без «нуль — 5★».



## Implementation plan

- `apps/api/src/scheduling/domain/appointment.aggregate.ts` — Рейтинг з JSON-LD у головній/локаціях (поріг; кеш).
- `apps/api/src/scheduling/domain/appointment.aggregate.spec.ts` — Proves: Рейтинг з JSON-LD у головній/локаціях (поріг; кеш).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/appointment.aggregate.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/appointment.aggregate.spec.ts` exit 0

## Why

Зірки Google — сигнал довіри; структуровані дані підвищують CTR і є частиною SEO-бази (T-2600a).

## Sources

- web-screens.md; T-240 (відгуки публічно), T-260 (демо-розмітка); SEO-контроль

## Done

- [ ] Рейтинг з JSON-LD у головній/локаціях (поріг; кеш)
- [ ] Оновлення подією (не cron перерахунок при кожному перегляді)
- [ ] Лінтер на «рейтинг без набраної кількості»

## Risks

- [ ] **Маніпуляція**: рейтинг рахується тільки з підтверджених відгуків (T-151), не з raw форми — тест

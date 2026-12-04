# T-4002 · Розширені подарункові сертифікати

- **Stage**: M6 (phase 40) · **Tags**: backend, marketing · **Complexity**: middle · **Depends on**: T-210
- **StoryPoints**: 12

## What
Розширені сертифікати: корпоративні bulk (CSV імпорт, унікальні коди), переказ балансу між сертифікатами, часткове погашення (залишок залишається), політики терміну дії (продовження за плату, неспоживані = breakage revenue), фізичні картки (нумерація, упаковка, POS активація), API для партнерів, гейміфікація (сховати суму до активації).



## Implementation plan

- `apps/api/src/memberships/domain/gift-membership-events.ts` — Розширені сертифікати: корпоративні bulk (CSV імпорт, унікальні коди), переказ балансу між сертифікатами, часткове погашення (залишок залишається), політики терміну дії (продовження за плату, неспоживані = breakage….
- `apps/api/src/memberships/domain/gift-membership.entity.ts` — Розширені сертифікати: корпоративні bulk (CSV імпорт, унікальні коди), переказ балансу між сертифікатами, часткове погашення (залишок залишається), політики терміну дії (продовження за плату, неспоживані = breakage….
- `apps/api/src/gift-certificates/gift-certificates.module.ts` — Розширені сертифікати: корпоративні bulk (CSV імпорт, унікальні коди), переказ балансу між сертифікатами, часткове погашення (залишок залишається), політики терміну дії (продовження за плату, неспоживані = breakage….
- `apps/api/src/memberships/application/gift-membership.spec.ts` — Proves: Розширені сертифікати: корпоративні bulk (CSV імпорт, унікальні коди), переказ балансу між сертифікатами, часткове погашення (залишок залишається), політики….

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/memberships/application/gift-membership.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/memberships/application/gift-membership.spec.ts` exit 0

## Why
B2B продажі сертифікатів. Гнучкість для клієнта. Breakage = додатковий дохід. Партнерський канал.

## Sources
- docs/gift-card-advanced.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі
- `gift-certificates.md` §Advanced

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.

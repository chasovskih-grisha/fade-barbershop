# T-2500a · Аналіз коду і пошук смолів (8/40)

- **Stage**: M6 (phase 40) · **Tags**: backend, quality · **Complexity**: senior · **Depends on**: T-004
- **StoryPoints**: 8

## What
Проаналізувати весь кодебаз: static analysis, lint, typecheck, manual review. Виявити дублювання, довгі функції, порушення SOLID, відсутність інтерфейсів, магіє податків. Create список смолів з пріоритетами.



## Implementation plan

- `apps/api/src/shared` — shared code base that receives the compiled smell list, rate-limit helpers and resilience patterns.
- `apps/api/src/shared/rate-limit` — rate-limit utility used by public API handlers.
- `apps/api/src/shared/resilience` — retry / circuit-breaker wrappers used across services.
- `apps/api/src/shared/deposit-resume-token.spec.ts` — Proves: Аналіз завершений — docs/code-analysis-2026-11.md.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shared/deposit-resume-token.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shared/deposit-resume-token.spec.ts` exit 0

## Why
Аналіз — основа рефакторингу. Список смолів дозволяє планувати роботу. Виявлені проблеми — для фіксації.

## Sources
- `package.json` (lint, typecheck скрипти)
- `docs/engineering-principles.md`
- `docs/review-checklist.md`

## Done

- [x] Аналіз завершений — `docs/code-analysis-2026-11.md`
- [x] Список смолів створений (P1–P4, 13 пунктів)
- [x] Пріоритети розставлені (таблиця «Order of work handed to the slices»)


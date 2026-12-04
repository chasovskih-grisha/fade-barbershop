# T-2400 · Ролі і права доступу в адмінці (15/15)

- **Stage**: M5 (phase 30) · **Tags**: backend, security, high-risk · **Complexity**: senior · **Depends on**: T-020, T-012
- **StoryPoints**: 15

## What
Implement рольову модель в адмінці: супер-адмін, менеджер, барбер. Різні права доступу до секцій/дій. Захист API ендпоінтів. UI фільтрація по ролі. Тестування всіх ролей.



## Implementation plan

- `apps/api/src/seed-admin-roles.ts` — Implement рольову модель в адмінці: супер-адмін, менеджер, барбер.
- `apps/api/src/identity/domain/role.ts` — Implement рольову модель в адмінці: супер-адмін, менеджер, барбер.
- `apps/api/src/identity/domain/admin-role.ts` — Implement рольову модель в адмінці: супер-адмін, менеджер, барбер.
- `apps/api/src/seed-admin-roles.spec.ts` — Proves: Implement рольову модель в адмінці: супер-адмін, менеджер, барбер.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/seed-admin-roles.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/seed-admin-roles.spec.ts` exit 0

## Why
Безпека і контроль доступу. Менеджери не бачать конфіденційні дані. Барбери бачать лише свій розклад і клієнтів. Супер-адмін — повний доступ.

## Sources
- ADR 0027 (рольова модель адмінки; статус **proposed** — рішення на старті задачі)
- `apps/api/src/identity/README.md` (роль `admin` — єдина у v1); AC 04
- Тестові дані з T-2104a (адмін-сід)

## dependencies
- T-2400a (модель ролей)
- T-2400b (frontend фільтрація)
- T-2400c (API захист)

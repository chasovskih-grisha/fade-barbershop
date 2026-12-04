# T-4487 · Статус-сторінка системи

- **Stage**: M6 (phase 40) · **Tags**: devops, infra, observability · **Complexity**: junior · **Depends on**: T-4204, T-303
- **StoryPoints**: 5

## What

Публічне `status.fade` (окремий домен) зі статусом компонентів (api, admin, web, оплати, sms, viber, пошта): сигнали з моніторингу T-4204, історія інцидентів, час роботи за період; автоматична публікація статусу + закрите повідомлення про TCP.



## Implementation plan

- `apps/web/src/app/locations/open-status.ts` — status.fade показує статуси з T-4204; історія і апайтейм.
- `apps/admin/src/app/calendar/visit-status.ts` — Авто-публікація інциденту; ручний editor для опису.
- `apps/api/src/locations/domain/open-status.ts` — Без «перебиття» конфіденційності (локації, маски).
- `apps/web/src/app/locations/__tests__/open-status.test.ts` — Proves: status.fade показує статуси з T-4204; історія і апайтейм.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/locations/__tests__/open-status.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/locations/__tests__/open-status.test.ts` exit 0

## Why

Клієнт не бачить «система лежить» — підтримка отримує шквал; статус-сторінка знижує кількість звернень і робить прозорість (операційний рівень).

## Sources

- observability.md; T-4204 (алерти), T-303 (DevOps); розділ комунікації інцидентів

## Done

- [ ] `status.fade` показує статуси з T-4204; історія і апайтейм
- [ ] Авто-публікація інциденту; ручний editor для опису
- [ ] Без «перебиття» конфіденційності (локації, маски)

## Risks

- [ ] **Постійне «✓»**: рендериться з реальних чеків, не UI-химера; перевірка кожний N сек

# T-4478 · Google-відгук: ланцюг запиту (enrich)

- **Stage**: M5 (phase 10) · **Tags**: backend, integrations, feedback · **Complexity**: middle · **Depends on**: T-240, T-260, T-150
- **StoryPoints**: 5

## What

За запитом T-240 (демо на вітрині) — покращення: генерація посилання на Місця Google (дія запиту відгуку через T-260, яка веде до Google), короткий ланцюг — «оцініть на Google, якщо залишили 5★ у нас» з правилом privacy (не «сам закачуємо оцінки»). Вимірювання переходів на Google.



## Implementation plan

- `apps/api/src/reputation/domain/verified-review.ts` — Посилання на Google Review з підтвердженого контексту (локація).
- `apps/api/src/locations/infrastructure/google-geocoder.ts` — Ланцюг «після 5★ — запрошення на Google» без примусу.
- `apps/api/src/feedback-surfaces/review-processing.policy.ts` — Лог переходів (метрика) без передачі особистих даних платформі.
- `apps/api/src/reputation/domain/verified-review-submission.spec.ts` — Proves: Посилання на Google Review з підтвердженого контексту (локація).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/reputation/domain/verified-review-submission.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/reputation/domain/verified-review-submission.spec.ts` exit 0

## Why

Кількість відгуків на Google — головний ранк-фактор локального SEO (T-2600a); внутрішні зірки не замінюють зовнішні.

## Sources

- web-screens.md; T-240 (відгуки), T-260 (демо), T-150 (анкета); правила платформ

## Done

- [ ] Посилання на Google Review з підтвердженого контексту (локація)
- [ ] Ланцюг «після 5★ — запрошення на Google» без примусу
- [ ] Лог переходів (метрика) без передачі особистих даних платформі

## Risks

- [ ] **Натиск**: не заохочуємо оцінки в обмін; текст «подяку барберу» без знижки за 5★ (політика Google)

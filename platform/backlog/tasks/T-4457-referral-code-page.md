# T-4457 · Сторінка «Мій код» реферальної програми

- **Stage**: M4 (phase 8) · **Tags**: backend, client-app · **Complexity**: junior · **Depends on**: T-220, T-142
- **StoryPoints**: 3

## What

Розділ у клієнтських поверхнях: мій рефер-код, посилання/QR шерінгу, статус запрошених (прийшов/не прийшов), бали за запрошення (T-142), ліміти програми (скільки за місяць). Копіювання посилання і share sheet.



## Implementation plan

- `apps/api/src/referrals/domain/referral-code-page.ts` — Код + посилання + QR у кабінеті/dодатку; share працює.
- `apps/api/src/referrals/application/referral-code-page.service.ts` — Статуси запрошених (без особистих даних про них).
- `apps/api/src/loyalty/application/generate-referral-code.use-case.ts` — Індикатор «залишилось N місць» за лімітом.
- `apps/api/src/referrals/domain/referral-state.spec.ts` — Proves: Код + посилання + QR у кабінеті/dодатку; share працює.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/referrals/domain/referral-state.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/referrals/domain/referral-state.spec.ts` exit 0

## Why

Реферальний механізм (T-220) сповільнюється, якщо клієнт не знає, як поділитись; видимий код і статус — найкращий нагадувач вступити в програму.

## Sources

- referrals.md; T-220 (механіка), T-142 (бали); client-screens.md

## Done

- [ ] Код + посилання + QR у кабінеті/dодатку; share працює
- [ ] Статуси запрошених (без особистих даних про них)
- [ ] Індикатор «залишилось N місць» за лімітом

## Risks

- [ ] **Фрод**: показ бонусу лише за «реально прийшов», не за «прийшов на лендінг» (пов'язано з T-220)

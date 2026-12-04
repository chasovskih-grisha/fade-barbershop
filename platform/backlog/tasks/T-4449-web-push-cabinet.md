# T-4449 · Web Push для кабінету

- **Stage**: M3 (phase 7) · **Tags**: backend, notifications · **Complexity**: junior · **Depends on**: T-032, T-4410
- **StoryPoints**: 3

## What

Push Notification у браузері для web-кабінету (VAPID): підписки на коло «кабінет відкритий у фоновому», доставка нагадувань/статусів поверх пулу мобільних (T-080) з дедуплікацією між поверхнями; екран згоди (тимчасовий запит), повага до тихих годин.



## Implementation plan

- `apps/api/src/identity/domain/push-token.ts` — Підписка VAPID, push «нагадування/статус» у браузері.
- `apps/api/src/notifications/chat-push.providers.ts` — Дедуплікація: push за каналом (мобайл/web) не шле двічі.
- `apps/api/src/notifications/application/chat-push.ts` — Тихі години і відмова в згоді поважаються.
- `apps/api/src/notifications/application/chat-push.spec.ts` — Proves: Підписка VAPID, push «нагадування/статус» у браузері.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/chat-push.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/chat-push.spec.ts` exit 0

## Why

Клієнт web без додатка — основний CLT-01 не мобільний у 50% випадків; без web push він пропускає нагадування, якщо додаток не встановлений.

## Sources

- web-cabinet-screens.md; notifications README; T-032, T-4410 (ліміти)

## Done

- [ ] Підписка VAPID, push «нагадування/статус» у браузері
- [ ] Дедуплікація: push за каналом (мобайл/web) не шле двічі
- [ ] Тихі години і відмова в згоді поважаються

## Risks

- [ ] **Дедуп каналів**: одна сесія (моб. push + web push) → один доставлений (журнал доставки T-080)

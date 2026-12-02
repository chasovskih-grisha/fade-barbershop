# T-4431 · Viber/Telegram Notification Channels

- **Stage**: M2 (phase 5) · **Tags**: backend, notifications, integration · **Complexity**: middle · **Depends on**: T-080, T-4400
- **StoryPoints**: 5

## What

Secondary delivery channels on top of `Notification` (T-080): Viber Bot / Telegram Bot linked by phone number (no authorization — linking token), channel fallback queue SMS → Viber → Telegram based on client preference, separate consent (T-4217 pumps communication preferences). Dev mode — delivery via dev container.

## Why

SMS does not always reach (foreign clients, removed phone), Viber is the most common messenger in CLT; increasing successful delivery of confirmation/reminders is critical (T-080).

## Sources

- notifications README; T-080; T-4217 (consents/quiet hours); T-4400 (lack of channel consent)

## Implementation plan

Paths:
- apps/api/src/notifications/domain/delivery-channel.ts
- apps/api/src/notifications/domain/delivery-channel.spec.ts
- apps/api/src/notifications/domain/viber-telegram-link.ts
- apps/api/src/notifications/domain/viber-telegram-link.spec.ts
- apps/api/src/notifications/application/send-with-fallback.ts
- apps/api/src/notifications/application/send-with-fallback.spec.ts
- apps/api/src/notifications/application/deliver-client-message.ts
- apps/api/src/notifications/application/deliver-client-message.spec.ts
- apps/api/src/notifications/application/deliver-client-message.fakes.ts

Checks:
- pnpm --filter @fade/api exec jest --runTestsByPath "$PWD/apps/api/src/notifications/domain/delivery-channel.spec.ts" "$PWD/apps/api/src/notifications/domain/viber-telegram-link.spec.ts" "$PWD/apps/api/src/notifications/application/send-with-fallback.spec.ts" "$PWD/apps/api/src/notifications/application/deliver-client-message.spec.ts"

## Done

- [ ] Viber/Telegram channels linked to phone by token; preference is set
      Токен прив'язки і модель преференції готові й покриті тестами; збереження
      прив'язки (таблиця + вебхук бота) — інфраструктурний крок за портом
      `DeliveryStandingReader`, без нього `DeliverClientMessage` пропускає номер.
- [x] Queue falls back to the next channel on failure
- [x] Consents and quiet hours are respected (test)

## Risks

- [ ] **Global phone**: Viber not available outside the region — "preference" binding + provider error → SMS fallback

## Implementation notes

- apps/api/src/notifications/application/deliver-client-message.fakes.ts
- apps/api/src/notifications/application/deliver-client-message.spec.ts
- apps/api/src/notifications/application/deliver-client-message.ts
- apps/api/src/notifications/application/send-with-fallback.spec.ts
- apps/api/src/notifications/application/send-with-fallback.ts
- apps/api/src/notifications/domain/delivery-channel.spec.ts
- apps/api/src/notifications/domain/delivery-channel.ts
- apps/api/src/notifications/domain/viber-telegram-link.spec.ts
- apps/api/src/notifications/domain/viber-telegram-link.ts

## QA

- `pnpm --filter @fade/api exec jest --runTestsByPath "$PWD/apps/api/src/notifications/domain/delivery-channel.spec.ts" "$PWD/apps/api/src/notifications/domain/viber-telegram-link.spec.ts" "$PWD/apps/api/src/notifications/application/send-with-fallback.spec.ts" "$PWD/apps/api/src/notifications/application/deliver-client-message.spec.ts"` exit 0

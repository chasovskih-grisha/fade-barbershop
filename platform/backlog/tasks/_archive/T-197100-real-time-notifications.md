# T-197100 · Реальні сповіщення (15/15)

- **Етап**: M5 (фаза 30) · **Теги**: backend, integration, high-risk · **Складність**: middle · **Залежності**: T-080, T-081
- **StoryPoints**: 15

## Що
Реалізувати WebSocket/FCM/Direct Push: сповіщення про запис, підтвердження, завершення, скасування, відгуки, лояльність. Підтримка offline-режиму.

## Навіщо
Критично для UX. Без сповіщень користувачі не знають про зміни статусу. Offline-режим — для стабільності.

## Джерела вимог
- ADR 0032 (сповіщення)
- notifications/README.md

## Залежності
- T-197a (WebSocket)
- T-197b (FCM/Direct)

## Implementation plan

- `apps/api/src/lib/notifications.ts` — Carry out the work this task describes.
- `apps/mobile/src/lib/notifications.ts` — Carry out the work this task describes.
- `apps/api/src/notifications/notifications.module.ts` — Carry out the work this task describes.
- `apps/mobile/src/lib/notification-preferences.test.ts` — Proves: Carry out the work this task describes.

Checks:
- `pnpm --filter @fade/mobile exec jest apps/mobile/src/lib/notification-preferences.test.ts`

## QA

- `pnpm --filter @fade/mobile exec jest apps/mobile/src/lib/notification-preferences.test.ts` exit 0


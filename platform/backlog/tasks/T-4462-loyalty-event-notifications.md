# T-4462 · Сповіщення подій лояльності

- **Stage**: M4 (phase 8) · **Tags**: backend, loyalty, notifications · **Complexity**: junior · **Depends on**: T-141, T-080
- **StoryPoints**: 3

## What

Пуш/сповіщення на кожну значущу подію лояльності: нараховано бали (після візиту), досягнуто рівня, скоро згорить (за 7 днів), використано бали. Конфігурація каналу (T-4431) і «не спамити» (дедуп + тихі години). Читаємо дані подій баланису (T-141).



## Implementation plan

- `apps/api/src/loyalty/application/loyalty-notifications.ts` — loyalty events (free visit granted/used, tier change) mapped to client notifications.
- `apps/api/src/loyalty/application/loyalty-notifications.spec.ts` — Proves: loyalty events (free visit granted/used, tier change) mapped to client notifications.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/loyalty/application/loyalty-notifications.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/loyalty/application/loyalty-notifications.spec.ts` exit 0

## Why

Бали без сповіщення відчуваються як «вигадані»; push на кожне нарахування посилює програму (T-140 мета: утримання).

## Sources

- loyalty README; notifications README; T-141, T-080; LYL-* (AC подій)

## Done

- [x] Сповіщення на 4 події лояльності (канал конфігурується) — `loyalty-notification-policy.ts` (`points_earned`/`tier_reached`/`points_spent`/`points_expiring`, `channels` config)
- [x] Дедуп і тихі години; «відписатися від лояльності» працює — `planLoyaltyNotifications` (dedupe, quiet hours, daily limit) + `LoyaltyNotificationPreferences.isSubscribed` у `loyalty-notifications.ts`
- [x] Юніт-тест на ліми і тайм-аут згорання — `loyalty-notifications.spec.ts` (daily limit/batch, 7-day expiry window)

## Implementation notes

Реконсиляція (2026-12-01): код уже в дереві й підключений до `loyalty.module.ts` та
`loyalty.notification.controller.ts`; 15 юніт-тестів зелені. Раніше рядок індексу
лишався `todo` попри готову реалізацію — статус приведено до `review`.

- apps/api/src/loyalty/application/loyalty-notification-policy.ts
- apps/api/src/loyalty/application/loyalty-notifications.ts

## Risks

- [x] **Спам**: 3 події за день → батч-пуш (правило макс. 1/день на клієнта) — `maxPerDay` + `batched` digest у `planLoyaltyNotifications`


# T-270ae · Subscriptions shop.fade.com.ua

- **Stage**: M6 (phase 40) · **Tags**: frontend · **Complexity**: senior · **Depends on**: T-270c, T-270
- **StoryPoints**: 8

## What

Subscriptions для online shop:
- Product subscription (гігієна/місячна доставка)
- Subscription management
- Flexible delivery schedule
- Pause/skip deliveries
- Subscription billing
- Usage analytics
- Integration з CRM (T-060)

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Subscription creation працює.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Subscription creation працює.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-270 (shop context)
- subscription best practices
- billing README

## Done

- [ ] Subscription creation працює
- [ ] Management працює
- [ ] Schedule flexibility працює
- [ ] Pause/skip працюють
- [ ] Billing працює
- [ ] Analytics працюють
- [ ] CRM integration працює

## Risks

- [ ] **Churn**: підписки можуть мати високий відтік

# T-270i · Order tracking shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: junior · **Depends on**: T-270h, T-276
- **StoryPoints**: 3

## What

Order tracking для online shop:
- Order status page
- Real-time status updates
- Tracking number display
- Status timeline (new → paid → shipped → delivered)
- Notification integration (T-080)
- Order history in cabinet

## Implementation plan

- `apps/api/src/shop/infrastructure/prisma-shop-order.repository.ts` — Status page працює.
- `apps/api/src/shop/infrastructure/shop-ordering-rows.ts` — Real-time updates працюють.
- `apps/api/src/shop/infrastructure/shop-orders.controller.ts` — Tracking number показується.
- `apps/api/src/billing/application/shop-order-payment.spec.ts` — Proves: Status page працює.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/billing/application/shop-order-payment.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/billing/application/shop-order-payment.spec.ts` exit 0

## Sources

- T-276 (delivery integration)
- T-4476 (order statuses)
- online-shop.md

## Done

- [ ] Status page працює
- [ ] Real-time updates працюють
- [ ] Tracking number показується
- [ ] Timeline працює
- [ ] Notifications працюють
- [ ] History працює

## Risks

- [ ] **Sync delays**: status updates можуть затримуватися

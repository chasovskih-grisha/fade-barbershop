# T-270bd · Quantity discounts shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270e, T-152
- **StoryPoints**: 5

## What

Quantity discounts для online shop:
- Tiered quantity discounts (2+ items, 5+ items)
- Real-time discount calculation in cart
- Discount badges on product cards
- Integration з discounts (T-152)
- Discount rules management
- Volume purchase incentives
- Analytics on discount usage

## Implementation plan

- `apps/api/src/discounts-admin/discounts-admin.service.ts` — Tiered discounts працюють.
- `apps/api/src/discounts-admin/discounts-admin.controller.ts` — Real-time calculation працює.
- `apps/web/src/lib/analytics/analytics-shop.ts` — Badges працюють.
- `apps/api/src/scheduling/application/book-appointment-discounts.spec.ts` — Proves: Tiered discounts працюють.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/book-appointment-discounts.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/book-appointment-discounts.spec.ts` exit 0

## Sources

- T-152 (discounts mechanics)
- T-153 (discounts admin)
- e-commerce best practices

## Done

- [ ] Tiered discounts працюють
- [ ] Real-time calculation працює
- [ ] Badges працюють
- [ ] Integration працює
- [ ] Rules management працює
- [ ] Incentives працюють
- [ ] Analytics працюють

## Risks

- [ ] **Margin impact**: quantity discounts можуть знизити маржу

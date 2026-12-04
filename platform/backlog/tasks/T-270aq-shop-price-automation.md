# T-270aq · Price automation shop.fade.com.ua

- **Stage**: M6 (phase 40) · **Tags**: backend, automation · **Complexity**: middle · **Depends on**: T-270, T-024
- **StoryPoints**: 5

## What

Price automation for online shop:
- Dynamic pricing rules
- Competitor price monitoring
- Automated price adjustments
- Volume-based pricing
- Seasonal pricing
- Price change notifications
- Integration with catalog (T-024)

## Implementation plan

- `apps/api/src/shop/domain/shop-events.ts` — Dynamic rules work.
- `apps/api/src/shop/application/shop.fakes.ts` — Competitor monitoring works.
- `apps/api/src/shop/application/shop-errors.ts` — Automated adjustments work.
- `apps/api/src/shop/application/shop-catalog.spec.ts` — Proves: Dynamic rules work.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-catalog.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-catalog.spec.ts` exit 0

## Sources

- T-024 (catalog prices)
- T-4548 (price management)
- pricing best practices

## Done

- [ ] Dynamic rules work
- [ ] Competitor monitoring works
- [ ] Automated adjustments work
- [ ] Volume pricing works
- [ ] Seasonal pricing works
- [ ] Notifications work
- [ ] Integration works

## Risks

- [ ] **Customer trust**: dynamic pricing may deter customers

# T-270al · Influencer program shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270x, T-062
- **StoryPoints**: 5

## What

Influencer program for online shop:
- Influencer portal & registration
- Discount codes & custom promo generation
- Affiliate link tracking
- Commission calculation & reporting
- Payout integration
- Integration with marketing campaigns (T-062)

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Registration works.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Registration works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-062 (campaign attribution)
- T-210 (referrals)
- online shop specifications

## Done

- [ ] Registration works
- [ ] Discount codes work
- [ ] Affiliate tracking works
- [ ] Commission calculation is correct
- [ ] Payout processing works
- [ ] Integration works

## Risks

- [ ] **Attribution accuracy**: click-to-purchase tracking across devices.

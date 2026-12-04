# T-270ak · Referral program shop.fade.com.ua

- **Stage**: M4 (phase 14) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270x, T-062
- **StoryPoints**: 5

## What

Referral program for online shop:
- Referral code generation for customers
- Share referral link functionality
- Referral discount for referrer
- Discount for referred friend
- Referral tracking and attribution
- Payout and credit processing
- Integration with referral context (T-062)

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Code generation works.
- `apps/admin/src/app/referrals/referral-model.ts` — Share link works.
- `apps/admin/src/app/referrals/referral-labels.ts` — Referrer discount works.
- `apps/admin/src/app/referrals/page.test.tsx` — Proves: Code generation works.

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/referrals/page.test.tsx`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/referrals/page.test.tsx` exit 0

## Sources

- T-062 (campaign attribution)
- T-210 (referrals)
- ADR 0014 (referral logic)

## Done

- [ ] Code generation works
- [ ] Share link works
- [ ] Referrer discount works
- [ ] Friend discount works
- [ ] Tracking works
- [ ] Payout processing works
- [ ] Integration works

## Risks

- [ ] **Fraud**: fake referral loops and coupon abuse.

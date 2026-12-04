# T-270s · Promo codes shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270f, T-152
- **StoryPoints**: 5

## What

Promo codes for online shop:
- Promo code input field
- Code validation
- Discount calculation
- Percentage and fixed amount discounts
- Minimum order requirements
- Usage limits (per user, total)
- Expiration dates
- Integration with discounts context (T-152)

## Implementation plan

- `apps/api/src/discounts/domain/promo-code.ts` — Input field works.
- `apps/web/src/lib/analytics/analytics-shop.ts` — Validation works.
- `apps/api/src/discounts/domain/promotion.entity.spec.ts` — Proves: Input field works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/discounts/domain/promotion.entity.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/discounts/domain/promotion.entity.spec.ts` exit 0

## Sources

- T-152 (discounts mechanics)
- T-153 (discounts admin)
- DSC-002 (promo validation)

## Done

- [ ] Input field works
- [ ] Validation works
- [ ] Discount calculation is correct
- [ ] Percentage/fixed discounts work
- [ ] Minimum order works
- [ ] Usage limits work
- [ ] Expiration works
- [ ] Integration works

## Risks

- [ ] **Abuse**: promo codes can be abused

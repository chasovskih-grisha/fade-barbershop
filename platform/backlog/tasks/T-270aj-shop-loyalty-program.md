# T-270aj · Loyalty program shop.fade.com.ua

- **Stage**: M4 (phase 11) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270x, T-140
- **StoryPoints**: 5

## What

Loyalty program for online shop:
- Points earned on purchases
- Points for orders (not visits, per ADR 0017)
- Points redemption for discounts
- Tiered loyalty levels
- Special perks for members
- Integration with loyalty context (T-140)
- Loyalty dashboard

## Implementation plan

- `apps/api/src/loyalty/domain/loyalty-program.entity.ts` — Points earning works.
- `apps/web/src/lib/analytics/analytics-shop.ts` — Points redemption works.
- `apps/api/src/loyalty/domain/loyalty-program.entity.spec.ts` — Proves: Points earning works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/loyalty/domain/loyalty-program.entity.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/loyalty/domain/loyalty-program.entity.spec.ts` exit 0

## Sources

- T-140 (loyalty counter)
- T-141 (loyalty free visit)
- ADR 0017 (shop/visit separation)
- loyalty README

## Done

- [ ] Points earning works
- [ ] Points redemption works
- [ ] Tiered levels work
- [ ] Special perks work
- [ ] Integration works
- [ ] Dashboard works

## Risks

- [ ] **Complexity**: loyalty rules can be convoluted

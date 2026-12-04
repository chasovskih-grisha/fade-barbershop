# T-270bc · Stock allocation optimization shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: backend, optimization · **Complexity**: senior · **Depends on**: T-270l, T-270
- **StoryPoints**: 8

## What

Stock allocation optimization for online shop:
- Predictive stock allocation across locations
- Demand forecasting algorithms
- Automated stock rebalancing between warehouses
- Multi-warehouse optimization
- Integration with inventory sync (T-270ar)
- ML-based demand prediction
- Stock allocation dashboard in admin

## Implementation plan

- `apps/api/src/shop/application/set-stock.ts` — Predictive allocation works.
- `apps/api/src/shop/domain/shop-events.ts` — Forecasting works.
- `apps/api/src/shop/application/shop.fakes.ts` — Rebalancing works.
- `apps/api/src/shop/application/shop-variants-stock.spec.ts` — Proves: Predictive allocation works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-variants-stock.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-variants-stock.spec.ts` exit 0

## Sources

- T-270l (stock management)
- T-270ar (inventory sync)
- inventory optimization best practices

## Done

- [ ] Predictive allocation works
- [ ] Forecasting works
- [ ] Rebalancing works
- [ ] Multi-warehouse optimization works
- [ ] Integration works
- [ ] ML prediction works
- [ ] Dashboard works

## Risks

- [ ] **Prediction accuracy**: demand forecasting models may be inaccurate during seasonal spikes.

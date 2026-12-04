# T-270h · Delivery integration shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, integration · **Complexity**: middle · **Dependencies**: T-270f, T-276
- **StoryPoints**: 5

## What

Delivery integration for online shop:
- Nova Poshta API integration
- Address validation
- Branch selection (department/post office)
- Delivery cost calculation
- Delivery time estimation
- Tracking number display
- Delivery status updates

## Requirement sources

- T-276 (delivery integration)
- SHOP-023
- online-shop.md

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Nova Poshta API works.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Nova Poshta API works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Done

- [ ] Nova Poshta API works
- [ ] Address validation works
- [ ] Branch selection works
- [ ] Cost calculation correct
- [ ] Time estimation works
- [ ] Tracking display works
- [ ] Status updates work

## Risks

- [ ] **API changes**: Nova Poshta may change API

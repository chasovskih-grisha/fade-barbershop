# T-270f · Checkout process shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Dependencies**: T-270e, T-274
- **StoryPoints**: 5

## What

Checkout process for online shop:
- Login/OTP step (if not logged in)
- Address form (self-pickup/delivery)
- Delivery method selection (Nova Poshta/self-pickup)
- Payment method selection
- Order summary
- Terms & conditions
- Place order button
- Order confirmation page

## Requirement sources

- T-274 (cart and checkout)
- SHOP-WEB-01–03
- T-011 (shared session)
- online-shop.md

## Implementation plan

- `apps/api/src/shop/application/checkout.ts` — Login step works.
- `apps/web/src/lib/analytics/analytics-shop.ts` — Address form works.
- `apps/api/src/shop/application/cart-checkout.spec.ts` — Proves: Login step works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/cart-checkout.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/cart-checkout.spec.ts` exit 0

## Done

- [ ] Login step works
- [ ] Address form works
- [ ] Delivery selection works
- [ ] Payment selection works
- [ ] Summary works
- [ ] Terms work
- [ ] Place order works
- [ ] Confirmation works

## Risks

- [ ] **Cart abandonment**: clients may leave checkout

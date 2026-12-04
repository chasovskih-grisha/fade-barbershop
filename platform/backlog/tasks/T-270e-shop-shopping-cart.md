# T-270e · Shopping cart shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270c, T-274
- **StoryPoints**: 5

## What

Shopping cart для online shop:
- Add to cart functionality
- Cart sidebar/modal
- Quantity adjustment
- Remove from cart
- Stock validation on cart update
- Cart persistence (localStorage/session)
- Cart total calculation
- Empty cart state

## Implementation plan

- `apps/api/src/shop/infrastructure/shop-cart.providers.ts` — Add to cart працює.
- `apps/api/src/shop/infrastructure/shop-cart.controller.ts` — Cart sidebar працює.
- `apps/api/src/shop/infrastructure/prisma-shop-cart.repository.ts` — Quantity adjustment працює.
- `apps/api/src/shop/application/cart-checkout.spec.ts` — Proves: Add to cart працює.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/cart-checkout.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/cart-checkout.spec.ts` exit 0

## Sources

- T-274 (cart and checkout)
- SHOP-WEB-01–03
- online-shop.md

## Done

- [ ] Add to cart працює
- [ ] Cart sidebar працює
- [ ] Quantity adjustment працює
- [ ] Remove працює
- [ ] Stock validation працює
- [ ] Persistence працює
- [ ] Total calculation коректна
- [ ] Empty state працює

## Risks

- [ ] **Stock conflicts**: cart items можуть бути недоступні

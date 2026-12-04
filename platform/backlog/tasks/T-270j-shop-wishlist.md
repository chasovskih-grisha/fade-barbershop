# T-270j · Wishlist shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: junior · **Depends on**: T-270c, T-4471
- **StoryPoints**: 3

## What

Wishlist для online shop:
- Add to wishlist button
- Wishlist page
- Wishlist persistence
- In-stock notifications
- Add to cart from wishlist
- Remove from wishlist
- Wishlist sharing

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Add to wishlist працює.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Add to wishlist працює.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-4471 (wishlist and reorder)
- online-shop.md
- ux-guidelines

## Done

- [ ] Add to wishlist працює
- [ ] Wishlist page працює
- [ ] Persistence працює
- [ ] In-stock notifications працюють
- [ ] Add to cart працює
- [ ] Remove працює
- [ ] Sharing працює

## Risks

- [ ] **Stock changes**: wished items можуть закінчитися

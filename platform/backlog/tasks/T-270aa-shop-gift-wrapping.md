# T-270aa · Gift wrapping shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: junior · **Depends on**: T-270f, T-270
- **StoryPoints**: 3

## What

Gift wrapping for online shop:
- Gift wrapping option in checkout
- Gift message input
- Gift box selection
- Wrapping cost calculation
- Gift note on receipt
- Gift wrapping inventory

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Option works.
- `apps/web/src/gift/__tests__/gift-card.spec.tsx` — Proves: Option works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/gift/__tests__/gift-card.spec.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/gift/__tests__/gift-card.spec.tsx` exit 0

## Sources

- T-270 (shop context)
- business requirements
- ux-guidelines

## Done

- [ ] Option works
- [ ] Message input works
- [ ] Box selection works
- [ ] Cost calculation is correct
- [ ] Note on receipt
- [ ] Inventory works

## Risks

- [ ] **Cost**: gift wrapping can be expensive

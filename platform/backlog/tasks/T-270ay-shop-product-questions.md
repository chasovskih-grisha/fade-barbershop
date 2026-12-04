# T-270ay · Product Q&A shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Dependencies**: T-270d, T-270o
- **StoryPoints**: 5

## What

Product Q&A for online shop:
- Ask question button
- Question submission form
- Customer answers
- Barber/staff answers
- Answer voting
- Q&A moderation
- Integration with reviews (T-270o)

## Requirement sources

- T-270o (product reviews)
- community best practices
- ux-guidelines

## Implementation plan

- `apps/api/src/shop/infrastructure/shop-product-row.ts` — Ask question works.
- `apps/api/src/shop/infrastructure/shop-product-write.ts` — Submission form works.
- `apps/api/src/shop/infrastructure/admin-shop-products.controller.ts` — Customer answers work.
- `apps/api/src/shop/infrastructure/shop-product-row.spec.ts` — Proves: Ask question works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/infrastructure/shop-product-row.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/infrastructure/shop-product-row.spec.ts` exit 0

## Done

- [ ] Ask question works
- [ ] Submission form works
- [ ] Customer answers work
- [ ] Staff answers work
- [ ] Voting works
- [ ] Moderation works
- [ ] Integration works

## Risks

- [ ] **Spam**: questions may be spam

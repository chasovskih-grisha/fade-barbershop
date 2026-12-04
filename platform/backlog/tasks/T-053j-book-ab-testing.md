# T-053j · A/B testing book.fade.com.ua

- **Stage**: M5 (phase 26) · **Tags**: frontend, analytics · **Complexity**: middle · **Depends on**: T-053c, T-110
- **StoryPoints**: 5

## What

A/B testing for quick-booking:
- Test step order variations
- Test CTA button text
- Test "Any barber" default behavior
- Test progress indicator placement
- Integration with analytics (T-110)
- Statistical significance analysis
- Result dashboard

## Implementation plan

- `apps/web/src/app/account/appointments/book-again.ts` — Framework Implemented.
- `apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx` — Proves: Framework Implemented.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx` exit 0

## Sources

- T-110 (analytics context)
- T-4598 (GA4 experiments)
- A/B testing best practices

## Done

- [ ] Framework Implemented
- [ ] 3 experiments launched
- [ ] Conversion tracked
- [ ] Statistical significance works
- [ ] Result dashboard works

## Risks

- [ ] **Sample size**: insufficient traffic for meaningful results

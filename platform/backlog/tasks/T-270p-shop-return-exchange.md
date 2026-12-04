# T-270p · Return and exchange shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270i, T-4470
- **StoryPoints**: 5

## What

Return and exchange for online shop:
- Return request form
- Reason selection
- Photo upload for condition
- Return label generation
- Exchange options
- Refund processing (T-094)
- Return tracking

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Return request works.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Return request works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-4470 (return/exchange)
- T-094 (refund mechanics)
- online-shop.md

## Done

- [ ] Return request works
- [ ] Reason selection works
- [ ] Photo upload works
- [ ] Label generation works
- [ ] Exchange options work
- [ ] Refund processing works
- [ ] Return tracking works

## Risks

- [ ] **Abuse**: returns may be abused

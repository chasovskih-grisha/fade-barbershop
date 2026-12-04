# T-270bf · Store credit shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270f, T-094
- **StoryPoints**: 5

## What

Store credit for online shop:
- Store credit balance display
- Store credit payment option
- Credit balance history
- Gift card to store credit conversion
- Refund to store credit option
- Integration with refund mechanics (T-094)
- Credit expiration handling

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Balance display works.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Balance display works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-094 (refund mechanics)
- T-210 (gift certificates)
- billing README

## Done

- [ ] Balance display works
- [ ] Payment option works
- [ ] History works
- [ ] Conversion works
- [ ] Refund option works
- [ ] Integration works
- [ ] Expiration handling works

## Risks

- [ ] **Accounting**: store credit accounting can be complex

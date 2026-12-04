# T-270bb · Price history shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270d, T-270
- **StoryPoints**: 5

## What

Price history для online shop:
- Track price changes over time
- Show price history on product page
- Price drop notifications
- Historical price chart
- Integration з catalog (T-024)
- Price prediction (optional)
- Price history API

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Price tracking працює.
- `apps/admin/src/app/settings/deposit-policy/deposit-policy-history.tsx` — History display працює.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Price tracking працює.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-024 (catalog prices)
- T-270 (shop context)
- e-commerce best practices

## Done

- [ ] Price tracking працює
- [ ] History display працює
- [ ] Drop notifications працюють
- [ ] Chart працює
- [ ] Integration працює
- [ ] Prediction працює
- [ ] API працює

## Risks

- [ ] **Data volume**: price history може займати багато місця

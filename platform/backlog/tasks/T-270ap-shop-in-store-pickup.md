# T-270ap · In-store pickup shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270f, T-4469
- **StoryPoints**: 5

## What

In-store pickup для online shop:
- Pickup location selection
- Pickup time slots
- Ready for pickup notification
- QR code for pickup
- Staff pickup confirmation
- Integration з shop-lite (T-271)
- Inventory sync

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Location selection працює.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Location selection працює.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-271 (shop-lite reserve)
- T-4469 (reserve to counter)
- online-shop.md

## Done

- [ ] Location selection працює
- [ ] Time slots працюють
- [ ] Ready notification працює
- [ ] QR code працює
- [ ] Staff confirmation працює
- [ ] Integration працює
- [ ] Inventory sync працює

## Risks

- [ ] **Coordination**: in-store pickup потребує координацію персоналу

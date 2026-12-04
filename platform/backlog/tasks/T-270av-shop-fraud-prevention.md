# T-270av · Fraud Prevention shop.fade.com.ua

- **Stage**: M1 (phase 4) · **Tags**: backend, security · **Complexity**: senior · **Depends on**: T-270g, T-4410
- **StoryPoints**: 8

## What

Fraud prevention for online shop:
- Suspicious order detection
- IP-based fraud scoring
- Velocity limits (if a user places many orders)
- Payment card fraud detection
- Account takeover prevention
- Integration with rate limiting (T-4410)
- Manual review queue

## Implementation plan

- `apps/api/src/shop/domain/shop-events.ts` — Suspicious order detection.
- `apps/api/src/shop/application/shop.fakes.ts` — IP-based fraud scoring.
- `apps/api/src/shop/application/shop-errors.ts` — Velocity limits (if a user places many orders).
- `apps/api/src/shop/application/shop-catalog.spec.ts` — Proves: Suspicious order detection.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-catalog.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shop/application/shop-catalog.spec.ts` exit 0


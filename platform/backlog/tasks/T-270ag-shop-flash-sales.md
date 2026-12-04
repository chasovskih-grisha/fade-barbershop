# T-270ag · Shop Flash Sales and Promotional Events

- **Stage**: M4 (phase 23) · **Tags**: shop, marketing, frontend · **Complexity**: middle · **Depends on**: T-270, T-270f
- **StoryPoints**: 5

## What

Support for time-limited flash sales, promotional countdown timers, special discount codes, and banner announcements in the online shop.



## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Flash sale scheduling and discount rules implemented.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Flash sale scheduling and discount rules implemented.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Why

Flash sales drive urgency and boost conversion rates during promotional campaigns.

## Sources

- `docs/online-shop.md`
- `docs/campaigns.md`

## Done

- [ ] Flash sale scheduling and discount rules implemented
- [ ] UI countdown timer and promotional banners added
- [ ] Order discount application verified

## Risks

- [ ] **High traffic load**: flash sales causing traffic spikes requiring caching and rate limiting.

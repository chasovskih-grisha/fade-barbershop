# T-4583 · Loyalty, Referral, and AI Analytics

- **Stage**: M6 (phase 15) · **Tags**: analytics, crm, ai · **Complexity**: senior · **Depends on**: T-4551, T-4554, T-4576
- **StoryPoints**: 8

## What

Advanced analytics for loyalty programs, referrals, and AI feature usage:
- Loyalty ROI analytics: cost of points/cashback vs incremental revenue, tier retention rates, redemption patterns.
- Referral funnel analytics: invite click-through rate, conversion rate, top referrers, fraud detection indicators.
- AI features usage analytics: virtual try-on adoption, recommendation click-through and conversion rates.
- Admin reporting views and automated weekly summary for founders.



## Implementation plan

- `apps/web/src/lib/analytics.ts` — Event tracking integration (Amplitude/GA4) for loyalty, referrals, and AI features.
- `scripts/check-analytics-pii.mjs` — Admin analytics screens for loyalty ROI and referral funnel.
- `apps/mobile/src/lib/analytics.ts` — Automated weekly summary report.
- `apps/web/src/lib/__tests__/analytics-acquisition.test.ts` — Proves: Event tracking integration (Amplitude/GA4) for loyalty, referrals, and AI features.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/analytics-acquisition.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/analytics-acquisition.test.ts` exit 0

## Why

Measure the effectiveness and ROI of retention and marketing programs to optimize rules and budgets.

## Sources

- `docs/observability.md`, T-4551 (loyalty), T-4554 (referrals), T-4576 (Amplitude taxonomy)

## Done

- [ ] Event tracking integration (Amplitude/GA4) for loyalty, referrals, and AI features
- [ ] Admin analytics screens for loyalty ROI and referral funnel
- [ ] Automated weekly summary report
- [ ] Unit & integration tests for analytics event emission

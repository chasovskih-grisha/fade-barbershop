---
id: T-5107
title: "Marketing Automation & Re-engagement Campaigns"
status: todo
sp: 5
priority: medium
category: frontend, backend
phase: 20
milestone: M4
source: "T-080 (notifications infrastructure)"
---
# T-5107 · Marketing Automation & Re-engagement Campaigns

- **Stage**: M4 (phase 20) · **Tags**: frontend, backend · **Complexity**: middle · **Depends on**: T-080
- **StoryPoints**: 5

## What

Automated marketing campaigns: "we miss you" emails after 60/90 days inactive, birthday discounts, service anniversary offers, and win-back incentives for lapsed clients. Reactivates lapsed clients at 1/3 the cost of acquiring new ones.

## Why

Reactivating lapsed clients costs 1/3 of acquiring new ones. Automated campaigns maintain top-of-mind awareness and drive repeat business without manual effort. Essential for steady revenue flow.

## Sources

- T-080 (notifications infrastructure)

## Done

- [ ] Inactive client detection (60/90 days since last visit)
- [ ] Birthday discount automation
- [ ] Service anniversary offers
- [ ] Win-back email/SMS campaigns
- [ ] Campaign analytics (open rate, conversion rate)

## Risks

- [ ] **Spam complaints**: Too many automated messages may trigger spam reports
- [ ] **Opt-out management**: Must respect client communication preferences

## Implementation plan

- `apps/api/src/retention/application/marketing-campaign.use-case.ts` — campaign orchestration.
- `apps/api/src/retention/application/marketing-campaign.spec.ts` — campaign tests.
- `apps/web/src/app/retention/` — client-facing campaign settings.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/retention/application/marketing-campaign.spec.ts`

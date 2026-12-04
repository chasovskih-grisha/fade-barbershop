# T-062 · InviteCode/ReferredBy and CampaignSent Fact

- **Stage**: M2 (phase 5) · **Tags**: backend · **Complexity**: junior · **Depends on**: T-060
- **StoryPoints**: 3

## What

`InviteCode` on profile (referral link source), `ReferredBy` on friend's first registration (last touch, 30 days, immutable — ADR 0014); `CampaignSent` event in `crm` (communication fact — anti-spam WNB-006 and ROI WNB-007).



## Implementation plan

- `apps/api/src/campaigns/domain/campaign.entity.ts` — Attribution recorded immutably.
- `apps/api/src/campaigns/domain/birthday-campaign.ts` — CampaignSent written and read for future campaigns.
- `apps/api/src/crm/domain/campaign-sent.repository.ts` — CampaignSent written and read for future campaigns.
- `apps/api/src/crm/domain/referral-campaign.spec.ts` — Proves: Attribution recorded immutably.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/crm/domain/referral-campaign.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/crm/domain/referral-campaign.spec.ts` exit 0

## Why

Attribution and communication tracking for referral program and marketing campaigns.

## Sources

- **ADR 0014**; WNB-007; crm README (terms, event)

## Done

- [ ] Attribution recorded immutably
- [ ] `CampaignSent` written and read for future campaigns

## Risks

- [ ] **Migrations**: schema changes break existing data — migration with backfill plan
- [ ] **Domain events**: subscriptions are idempotent (ADR 0009/0016 pattern)

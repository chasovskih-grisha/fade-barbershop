---
id: T-5203
title: "Client Lifetime Value Prediction and Retention Scoring"
status: todo
sp: 8
priority: high
category: analytics, backend
phase: 14
milestone: M3
source: "T-111, T-4575 (analytics events), ANL-*"
---
# T-5203 · Client Lifetime Value Prediction and Retention Scoring

- **Stage**: M3 (phase 14) · **Tags**: analytics, backend · **Complexity**: senior · **Depends on**: T-111
- **StoryPoints**: 8

## What

Per-client value model built from visit frequency (RFM: recency, frequency, monetary), average ticket, service mix and no-show rate. Produces an LTV estimate, an at-risk flag (recent visit interval 1.5× above the client's own norm) and a cohort classification (new / loyal / at-risk / lapsed / VIP). Scores are refreshed nightly and exposed on the client card in the admin, plus a cohort board.

## Why

Not all clients deserve the same effort: a monthly regular and a once-a-year visitor both look "active" in a visit count. Scoring makes retention spend targeted (win-back only for at-risk, VIP treatment only for top decile) and turns analytics from vanity metrics into an actual operating list.

## Sources

- T-111 (analytics dashboard), T-4575…T-4589 (analytics events)
- ANL-* checklist items, docs/analytics.md

## Done

- [ ] RFM inputs computed per client from visit history (no manual entry)
- [ ] LTV estimate and cohort label stored per client, versioned by scoring date
- [ ] At-risk flag when the current gap exceeds 1.5× the client's own median interval
- [ ] Admin client card shows LTV, cohort and at-risk badge
- [ ] Cohort board: counts and revenue per cohort, trend week over week

## Risks

- [ ] **Cold start**: clients with 1–2 visits have unreliable estimates; show "insufficient data", never a fake number
- [ ] **Metric misuse**: LTV is a prioritisation aid, not a per-client price lever; document this in the UI copy
- [ ] **Event gaps**: if analytics events are missing, scoring silently degrades; log coverage per client

## Implementation plan

- [ ] `apps/api/src/analytics/domain/client-score.entity.ts` — RFM/LTV value object with `insufficientData` state.
- [ ] `apps/api/src/analytics/application/score-clients.use-case.ts` — nightly batch scoring, idempotent per (client, date).
- [ ] `apps/api/src/analytics/application/score-clients.spec.ts` — tests: cold start, at-risk threshold, deterministic RFM buckets.
- [ ] `apps/admin/src/app/clients/` — LTV/cohort badge on the client card.
- [ ] `apps/admin/src/app/analytics/cohorts/` — cohort board.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/analytics/application/score-clients.spec.ts`
- Manual: re-running the batch for the same date does not duplicate score rows

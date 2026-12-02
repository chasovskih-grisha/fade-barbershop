---
id: T-5104
title: "Review Generation Automation"
status: todo
sp: 5
priority: medium
category: frontend, backend
phase: 12
milestone: M4
source: "T-080 (notifications infrastructure)"
---
# T-5104 · Review Generation Automation

- **Stage**: M4 (phase 12) · **Tags**: frontend, backend · **Complexity**: middle · **Depends on**: T-080
- **StoryPoints**: 5

## What

Automated post-visit review requests sent via SMS/email 24 hours after appointment completion, with direct links to Google, Yelp, and Facebook. Generates 3-5x more reviews than manual asks, critical for local SEO and new customer acquisition.

## Why

88% of consumers read reviews before choosing a barber. Automated review requests dramatically increase review velocity, improving local search ranking and social proof. Low effort, high impact for customer acquisition.

## Sources

- T-080 (notifications infrastructure)

## Done

- [ ] Automated review request 24h post-visit
- [ ] Direct links to Google, Yelp, Facebook
- [ ] Review status tracking (pending, posted, failed)
- [ ] Review analytics dashboard
- [ ] Client opt-out preference

## Risks

- [ ] **Review platform TOS**: Automated review requests may violate platform terms if not structured correctly
- [ ] **Client fatigue**: Too many requests may annoy clients

## Implementation plan

- `apps/api/src/notifications/application/send-review.request.use-case.ts` — review request orchestration.
- `apps/api/src/notifications/application/send-review.request.spec.ts` — tests for review request scheduling.
- `apps/web/src/app/review/` — review request UI and history.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/send-review.request.spec.ts`

---
id: T-5105
title: "Staff Performance Tracking"
status: todo
sp: 5
priority: medium
category: frontend, backend
phase: 16
milestone: M4
source: "T-111 (analytics dashboard)"
---
# T-5105 · Staff Performance Tracking

- **Stage**: M4 (phase 16) · **Tags**: frontend, backend · **Complexity**: middle · **Depends on**: T-111
- **StoryPoints**: 5

## What

Staff performance dashboard tracking productivity metrics: clients per hour, average ticket value, service completion time, and client satisfaction scores. Enables data-driven scheduling, identifies top performers, and supports compensation decisions.

## Why

Transforms "gut feel" management into data-driven operations. Identifies top performers for incentives, helps with scheduling optimization, and creates accountability across the team.

## Sources

- T-111 (analytics dashboard)

## Done

- [ ] Productivity metrics per barber (clients/hour, avg ticket, completion time)
- [ ] Client satisfaction scores per service
- [ ] Performance trends and comparisons
- [ ] Manager dashboard with alerts
- [ ] Exportable performance reports

## Risks

- [ ] **Privacy**: Individual performance data must be handled carefully
- [ ] **Fairness**: Metrics may not capture full value (e.g., customer relationships)

## Implementation plan

- `apps/api/src/analytics/application/staff-performance.use-case.ts` — performance metric aggregation.
- `apps/api/src/analytics/application/staff-performance.spec.ts` — metric calculation tests.
- `apps/admin/src/app/staff-performance/` — admin performance dashboard.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/analytics/application/staff-performance.spec.ts`

---
id: T-5102
title: "Waitlist Management Automation"
status: todo
sp: 5
priority: medium
category: frontend, backend
phase: 16
milestone: M4
source: "T-170 (waitlist core); T-171 (waitlist surfaces)"
---
# T-5102 · Waitlist Management Automation

- **Stage**: M4 (phase 16) · **Tags**: frontend, backend · **Complexity**: middle · **Depends on**: T-170
- **StoryPoints**: 5

## What

Automated waitlist that fills cancelled appointment slots instantly. When a cancellation occurs, the system automatically contacts the next person on the waitlist via SMS/email with a time-limited booking link. Increases booking utilization by 30%+ with zero extra staff time.

## Why

Cancelled slots are lost revenue. Automated waitlist management fills them without manual intervention, maximizing chair utilization. Industry data shows 30%+ recovery of cancelled slots.

## Sources

- T-170 (waitlist core)
- T-171 (waitlist surfaces)

## Done

- [ ] Waitlist entry creation from client portal and phone
- [ ] Automatic SMS/email notification on slot cancellation
- [ ] Time-limited booking link (15 min expiry)
- [ ] Priority-based queue (loyalty members first)
- [ ] Waitlist analytics (fill rate, response time)

## Risks

- [ ] **Race conditions**: Multiple waitlist candidates may try to book same slot simultaneously
- [ ] **Spam**: Too many waitlist notifications may annoy clients

## Implementation plan

- `apps/api/src/waitlist/application/fill-cancelled-slot.use-case.ts` — slot cancellation → waitlist notification orchestration.
- `apps/api/src/waitlist/application/fill-cancelled-slot.spec.ts` — tests for slot filling and notification.
- `apps/web/src/app/waitlist/` — client waitlist entry and notification UI.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/waitlist/application/fill-cancelled-slot.spec.ts`

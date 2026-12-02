---
id: T-5209
title: "Post-Visit Upsell and Rebooking Triggers"
status: todo
sp: 5
priority: medium
category: growth, backend
phase: 16
milestone: M4
source: "T-080, T-180 (win-back), service-interval data"
---
# T-5209 · Post-Visit Upsell and Rebooking Triggers

- **Stage**: M4 (phase 16) · **Tags**: growth, backend · **Complexity**: middle · **Depends on**: T-080
- **StoryPoints**: 5

## What

Rules that fire in the 24–72 h window after a completed visit: a rebooking prompt timed to the service's natural interval (fade ≈ 3 weeks, beard trim ≈ 2), an add-on suggestion drawn from what the client actually booked before, and a retail hint tied to the service just performed. Suggestions are capped and respect the client's communication preferences.

## Why

The days right after a visit are when a client is most satisfied and most willing to lock in the next appointment — yet the next booking is usually left to chance. Interval-timed rebooking converts satisfaction into a scheduled chair, and it is cheap to build on top of data the shop already holds.

## Sources

- T-080 (notifications), T-180 (win-back), T-5205 (preferences)
- Service interval assumptions from catalogue (T-024)

## Done

- [ ] Service interval per catalogue item, editable by admin
- [ ] Rebooking prompt scheduled from the actual completion time, not the appointment time
- [ ] Suggestion selected from the client's own history; no duplicate nudge for the same completed visit
- [ ] Frequency capped and suppressed if the client already has a future booking
- [ ] Conversion measured per rule (sent → booked)

## Risks

- [ ] **Over-messaging**: this rule stacks on top of reminders and win-back; the cap must be global, not per rule
- [ ] **Wrong interval**: a nudge arriving too early reads as noise; default intervals must be conservative
- [ ] **Attribution**: conversion measured only through the tracked link, not by guessing

## Implementation plan

- [ ] `apps/api/src/growth/domain/upsell-rule.ts` — rule value object: trigger event, delay, interval source, cap key.
- [ ] `apps/api/src/growth/application/schedule-upsell.use-case.ts` — schedule on visit completion; cancel when a next booking appears.
- [ ] `apps/api/src/growth/application/upsell.spec.ts` — tests: no duplicate per visit, suppressed on existing future booking, cap enforced across rules.
- [ ] `apps/admin/src/app/growth/upsell-rules/` — rule editor and conversion readout.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/growth/application/upsell.spec.ts`
- Manual: completing a visit with an existing future booking schedules no nudge

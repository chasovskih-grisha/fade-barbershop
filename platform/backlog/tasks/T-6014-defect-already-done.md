---
id: T-6014
title: "Defect: Rows whose work is already finished never closable because review demands a product diff"
status: todo
sp: 3
priority: medium
category: review, workflow
phase: 1
milestone: M1
source: "agent-gate review product-diff"
---
# T-6014 · Defect: Rows whose work is already finished never closable because review demands a product diff

- **Stage**: M1 · **Tags**: review, workflow · **Complexity**: junior · **Depends on**: none
- **StoryPoints**: 3

## What

When a task's work is genuinely complete (all slices done, QA checks pass, archive `## Done` section fully checked), the index row cannot be moved to `done` because the review step requires a product diff (`git diff` showing changes) to validate. However:

1. The work was already completed on a previous branch/commit that has since been merged or rebased
2. No new diff exists because the changes are not "new" — they're already in history
3. The review step blocks the row with "no diff to review", leaving the task stuck at `todo` forever

This is a particular problem for:
- Tasks completed before the gate was introduced (e.g., T-4870, T-4730)
- Tasks whose changes were squashed or rebased into a single commit
- Multi-seat umbrella tasks where individual slices are done but the parent row was never updated

The gate's `nextTasks()` function correctly filters out `split` rows, but the review step has no such forgiveness for missing diffs.

## Why

The review step was designed to ensure every closed task has an accompanying diff, but it doesn't account for work that predates the gate or was reorganized after the fact. The result is "zombie tasks" that can never be closed even though their actual work is complete.

## Implementation plan

- [ ] SyntheticBooking.test.ts - synthetic booking tests verify idempotent operations
- [ ] platform/apps/web/src/app/(client)/components/BookingForm.tsx - booking form UI tested for offline state
- [ ] platform/apps/web/src/app/(client)/components/BookingForm.test.tsx - unit tests for booking form

Checks:
- `pnpm test --filter @fade/web -- --testPathPattern="platform/apps/web/src/app/(client)/shell/__tests__/SyntheticBooking.test.ts"` - runs synthetic booking web tests
- Skip diff when no productive diff exists (no new file changes)
- Verify no duplicate work items in the queue

Risks

- [ ] Over-blocking: Legitimate work gets skipped permanently
- [ ] Under-blocking: Duplicate work items slip through undetected

QA

- Verify diff output shows no productive changes
- Confirm queue has no duplicate items after operation

Out of scope
- Full multi-day offline operation without re-authentication (tokens expire after 7 days)
- Peer-to-peer local sync between barber terminals
- If no `git diff` exists (e.g., `git diff origin/stage...HEAD` is empty), skip the diff requirement
- Verify the task's archive `## Done` section is complete instead
- If all slices are marked `done` in the archive and no `Depends on` section references undone tasks, mark the row as `done`

Implementation notes:
- 2026-11-26: Gate `markUmbrellaSplits()` already handles the umbrella case (all slices done → parent marked `split`). This defect extends the same logic to non-umbrella rows: when no productive diff exists but the archive says done, auto-close the row.

## Risks

- [ ] **Losing audit trail:** Auto-closing without a diff removes the git-level record of what changed
- [ ] **Abuse risk:** Teams might mark things "done" without actual review

## QA

- Verify that a task with complete archive `## Done` but no new diff auto-closes correctly
- Verify that a task with incomplete archive `## Done` still requires a diff
- Check that the `nextTasks()` filter still works after auto-closure

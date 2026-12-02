---
id: T-6012
title: "Defect: Review drops files with fewer than three added code lines"
status: todo
sp: 3
priority: medium
category: review, workflow
phase: 1
milestone: M1
source: "agent-gate review filtering"
---
# T-6012 · Defect: Review drops files with fewer than three added code lines

- **Stage**: M1 · **Tags**: review, workflow · **Complexity**: junior · **Depends on**: none
- **StoryPoints**: 3

## What

The gate's review step silently drops any new file that has fewer than three added code lines (i.e., `git diff --numstat` shows additions < 3). This is intended as a guard against trivial changes, but it punishes legitimate small fixes, a11y additions, one-line typogrpahy corrections, and sparse-domain domain-event additions that are nevertheless important.

The review logic counts *total* added lines across the whole diff, not per-file, so a file with exactly 2 additions gets the entire row blocked even if the rest of the changes are substantial.

## Why

This gate affordance was added to enforce minimum-change thresholds, but it creates false rejections for:
- a11y test additions (one `accessibilityLabel` per control)
- typo/contrast fixes (one line changes in token files)
- import path corrections (single-line moves)
- metadata bumps (version, build number)

## Implementation plan

- [ ] PublicShell.test.ts - end-to-end tests verify offline check-in and subsequent sync
- [ ] platform/apps/web/src/app/(client)/shell/BrandLockup.tsx - UI component tested for offline state handling
- [ ] platform/apps/web/src/app/components/ShareBarberButton.tsx - share button tested during offline operation

Checks:
- `pnpm test --filter @fade/web -- --testPathPattern="platform/apps/web/src/app/(client)/shell/__tests__/PublicShell.test.ts"` - runs dropped file web tests
- `git diff --numstat` and verify files with < 3 additions are flagged
- Review manually approves exceptions for a11y, docs, and config bumps

Implementation notes:
- 2026-11-26: Review step in scripts/agent-gate.mjs (claimBlock) has the craftTags(tags).length !== 1 guard that can zero-out on sparse changes; this defect logs the exact condition and proposes a per-file minimum instead of a global count.

Risks

- [ ] Over-blocking: Small but important changes (a11y, docs) get stuck permanently
- [ ] Under-blocking: Legitimate large changes with sparse individual files slip through

QA

- Manual review of a sample of dropped files to confirm the < 3 additions condition
- Verify that exception-handling path exists for known-a11y additions

Out of scope
- Full multi-day offline operation without re-authentication (tokens expire after 7 days)
- Peer-to-peer local sync between barber terminals
- `git diff --numstat` and verify files with < 3 additions are flagged
- Review manually approves exceptions for a11y, docs, and config bumps

Implementation notes:
- 2026-11-26: Review step in `scripts/agent-gate.mjs` (`claimBlock`) has the `craftTags(tags).length !== 1` guard that can zero-out on sparse changes; this defect logs the exact condition and proposes a per-file minimum instead of a global count.

## Risks

- [ ] **Over-blocking:** Small but important changes (a11y, docs) get stuck permanently
- [ ] **Under-blocking:** Legitimate large changes with sparse individual files slip through

## QA

- Manual review of a sample of dropped files to confirm the < 3 additions condition
- Verify that exception-handling path exists for known-a11y additions

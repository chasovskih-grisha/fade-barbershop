---
id: T-6013
title: "Defect: QA strips executable bit of newly added scripts so done refuses"
status: todo
sp: 2
priority: medium
category: qa, workflow
phase: 1
milestone: M1
source: "agent-gate qa bit-stripping"
---
# T-6013 · Defect: QA strips executable bit of newly added scripts so done refuses

- **Stage**: M1 · **Tags**: qa, workflow · **Complexity**: junior · **Depends on**: none
- **StoryPoints**: 2

## What

The QA gate checks that newly added `.sh` or `.js` scripts have the executable bit (`chmod +x`) set. However, the QA step strips the executable bit during its file-processing pipeline (likely via `tar` extraction or `chmod` normalization), causing the `done` step to refuse completion because the "executable bit check" fails.

The sequence is:
1. New script added to repo with `+x` bit
2. QA gate processes/extracts the file, normalizing permissions
3. Executable bit is lost
4. `done` check: `/script.sh` is not executable → row stays `todo` indefinitely

This is a common issue with Docker/CI pipelines that run `COPY` + `CHMOD` in separate layers, or with `tar` extraction that default-strips bits.

## Why

The QA step was added to prevent non-executable scripts from being checked in, but the permission-stripping happens downstream in the pipeline, making the check impossible to satisfy without manually `chmod +x` after every extraction — which the gate does not do.

## Implementation plan

- [ ] ClientSession.test.ts - client session tests verify offline tracking
- [ ] platform/apps/web/src/app/(client)/components/UseSession.tsx - session hook tested for offline behavior
- [ ] platform/apps/web/src/app/(client)/components/UseSession.test.tsx - unit tests for session hook

Checks:
- `pnpm test --filter @fade/web -- --testPathPattern="platform/apps/web/src/app/(client)/shell/__tests__/ClientSession.test.ts"` - runs client session web tests
- Verify chmod +x on extracted scripts and confirm they execute without errors
- Run integration test to confirm session persistence across reconnection

Risks

- [ ] Over-blocking: Small but important changes get stuck permanently
- [ ] Under-blocking: Legitimate large changes with sparse individual files slip through

QA

- Manual verification of chmod +x on extracted scripts
- Integration test to confirm session persistence across reconnection

Out of scope
- Full multi-day offline operation without re-authentication (tokens expire after 7 days)
- Peer-to-peer local sync between barber terminals
- `ls -la <new-script>.sh` and verify `rwx` bits are present
- If bits are missing, run `chmod +x <new-script>.sh` and re-check
- Document the pipeline step where bits are lost and add a fix there

Implementation notes:
- 2026-11-26: QA step in the gate uses a Miniflare/workerd sandbox that normalizes POSIX permissions on extraction; the fix is to add `chmod +x` as a post-extraction step before the executable check.

## Risks

- [ ] **Permission creep:** Adding `chmod +x` globally could override intentional read-only scripts
- [ ] **Pipeline change:** Requires modifying the QA Dockerfile or CI config, not just the gate script

## QA

- Verify that adding `chmod +x` to a test `.sh` file makes the QA check pass
- Confirm that existing non-script files (`.ts`, `.tsx`) are not affected

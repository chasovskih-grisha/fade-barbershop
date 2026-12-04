---
name: accept-task
description: Move the review row that unblocks the most todos to qa, or on a later run move a published qa task to done.
---

# Accept one reviewed task

Load this skill only for an `accept` run.

1. Stay in this automation's worktree, detached at `origin/stage`. If `git status --porcelain` is non-empty, stop.
2. Read the queue, then take one row. `node scripts/agent-gate.mjs triage` is a read-only report: it prints the status counts, how many review rows have a runnable plan, the next accept targets as `accept next: <id> (unblocks <n>)`, and the review rows that still need a plan as `needs plan: <id>`. Accept targets are not oldest-first: among review rows with a runnable plan, the gate picks the one the most `todo` rows name in `Depends on` (ties by id). The `accept next:` order is the order to work in; `node scripts/agent-gate.mjs accept` with no `--task` applies that same pick itself. If any `review` row remains, take the top one and stop after this step. Run `node scripts/agent-gate.mjs qa --task <id>`. This normal path needs a review commit that adds the planned test: the script runs the planned test, runs it again with the product files restored, and sets `qa` only when the second run fails. If `qa` reports the review commit was not found (a row flipped before the index was split), run `node scripts/agent-gate.mjs accept --task <id>` instead; it restores each product file the plan names to the commit before the one that last wrote it for that task and requires the planned check to fail without them. Do not write `## QA` or the index by hand. Do not run `done` in this run.
3. A review row that appears under `needs plan:` has no runnable `Checks:` yet, so accept skips it. `node scripts/agent-gate.mjs next --seat <seat> --needs-plan` lists that seat's `todo` rows whose only gap is the plan — the backfill queue that produces plans accept can use. Do not invent a plan on an accept run; leave the row in `review`.
4. On a later run, when no `review` row remains, take the oldest `qa` row whose `qa` commit is already on `origin/stage` and run `node scripts/agent-gate.mjs done --task <id>`. The command refuses a `qa` commit from the current run.
5. When a command fails, add one defect task tagged for the owning seat and leave the original row in `review`. Do not implement a product fix on this run.

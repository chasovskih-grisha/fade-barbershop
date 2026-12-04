---
name: claim-task
description: Sync this worktree to origin/stage, read the gate's queue, claim one ready todo, and stop if the tree is dirty.
---

# Claim one task

Load this skill at the start of an `implement` run, before any product edit.

1. Stay in this automation's worktree. It is detached at `origin/stage`. Do not create a branch. Do not checkout `stage`.
2. If this seat already has an `in_progress` task, do not claim. Implement that task.
3. Ask the gate which rows are claimable. `node scripts/agent-gate.mjs next --seat <this seat>` prints the `ready <id>` rows and the `blocked <id>: <reason>` rows for this seat. For the plan-backfill queue — rows whose only gap is the plan — run `node scripts/agent-gate.mjs next --seat <this seat> --needs-plan`; it prints `<plan-code>  <id>` lines (`plan-missing`, `plan-no-owned-path`, `plan-no-test`, `plan-check-not-running-test`) or `none`. `node scripts/agent-gate.mjs triage` is a read-only snapshot of the whole backlog: status counts, runnable vs plan-less review rows, how many `todo` rows sit behind in-flight work, and the next accept targets by unblock count. `next`, `next --needs-plan`, and `triage` do not edit the backlog.
4. On the chosen ready `todo`, write this section in its task file before claiming (a row from the `--needs-plan` queue needs this plan first):

```markdown
## Implementation plan

Paths:
- <product path under this seat's owns>
- <test path under this seat's owns>

Checks:
- <command that runs that test file>
```

The test must fail when the product change is absent. A command that already passes, including the whole package suite, does not count.

5. Run `node scripts/agent-gate.mjs claim --seat <this seat>`. The command commits that plan and sets the row to `in_progress`. A seat with another `in_progress` row is refused. If it prints `none`, stop. That is a successful run.

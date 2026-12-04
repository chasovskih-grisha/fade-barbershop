# Build team

The backlog is burned through one gated status move at a time. `scripts/agent-gate.mjs` is the
only writer of `review`, `qa` and `done`; the pre-push hook re-checks every status move against
`origin/stage`.

## Daily loop

- `node scripts/agent-gate.mjs triage` — counts, the review rows worth accepting next (by how many
  `todo` rows they unblock), and the stuck review rows with their exact plan problem code.
- `node scripts/agent-gate.mjs next --seat <seat>` — ready rows; `--needs-plan` filters to rows
  whose only gap is the plan.
- `node scripts/agent-gate.mjs plan --task <id>` — scaffolds `## Implementation plan` from the
  review commit (or commits citing the task): owned product + test files and the repo's check
  command. It does not accept the row.
- `node scripts/agent-gate.mjs accept --task <id>` — needs an owned product, an owned test, a
  check that runs that test, and a check that fails when the product is reverted.
- `node scripts/agent-gate.mjs qa --task <id>` then `done --task <id>` — `done` requires the `qa`
  commit on `origin/stage`; only product files named by this task's plan are allowed to be dirty.
- `node scripts/agent-gate.mjs withdraw --task <id>` — review rows whose commit has no owned
  product evidence go back to `todo`.

## Audits

- `audit` — done rows with a placeholder plan, no check, no QA record, or unchecked `Done` boxes.
- `owns` — review plans naming a product file the row's craft does not own, or a test no craft
  owns. The product must belong to the row's craft; the test may belong to any craft seat.

`pnpm agents:validate` still reports pre-existing `owns` overlaps; treat its output as a report,
not as a blocker.

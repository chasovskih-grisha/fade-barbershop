# T-3300 · Payroll calculation (Payroll)

- **Stage**: M6 (phase 40) · **Tags**: backend, hr, high-risk · **Complexity**: senior · **Dependencies**: T-023, T-090, T-2400
- **StoryPoints**: 25

## What
Payroll calculation: base + % from services + % from sales + tips + bonuses - fines (no-show). Flexible commission schemes by roles/services/locations. Payouts: cash/card/transfer, schedule (weekly/monthly), slips, taxes, social contributions.



## Implementation plan

- `apps/api/src/billing/domain/commission-payroll.ts` — Payroll calculation: base + % from services + % from sales + tips + bonuses - fines (no-show).
- `apps/api/src/automation/domain/workflow-rule-engine.ts` — Payroll calculation: base + % from services + % from sales + tips + bonuses - fines (no-show).
- `apps/api/src/retention/domain/win-back-engine.entity.ts` — Payroll calculation: base + % from services + % from sales + tips + bonuses - fines (no-show).
- `apps/api/src/automation/domain/workflow-rule-engine.spec.ts` — Proves: Payroll calculation: base + % from services + % from sales + tips + bonuses - fines (no-show).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/automation/domain/workflow-rule-engine.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/automation/domain/workflow-rule-engine.spec.ts` exit 0

## Why
HR/finance automation. Transparency for barbers. Labor code compliance. Fewer errors.

## Requirement sources
- docs/payroll.md — real document from 2026-09-24 (data state + open decisions for founder)
- docs/hr.md — phantom 2026-09-22: file never existed; source accepted at task start
- Labor Code of Ukraine

## Dependencies
> Slices allocated at task start; separate subtask files created then if needed.

# T-3601 · GDPR Compliance

- **Stage**: M5 (phase 30) · **Tags**: backend, legal, security · **Complexity**: senior · **Depends on**: T-002, T-060
- **StoryPoints**: 18

## What
GDPR / Personal Data Protection Act: data mapping, lawful basis of processing, consent management (granular), data export (JSON/CSV), right to be forgotten (anonymization pipeline), retention policies, DPA with processors, DPIA for high-risk processing, data breach notification (within 72h), DPO contacts.



## Implementation plan

- `apps/api/src/retention/domain/gdpr-compliance.service.ts` — GDPR / Personal Data Protection Act: data mapping, lawful basis of processing, consent management (granular), data export (JSON/CSV), right to be forgotten (anonymization pipeline), retention policies, DPA with….
- `apps/api/src/retention/gdpr-compliance.spec.ts` — Proves: GDPR / Personal Data Protection Act: data mapping, lawful basis of processing, consent management (granular), data export (JSON/CSV), right to be forgotten….

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/retention/gdpr-compliance.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/retention/gdpr-compliance.spec.ts` exit 0

## Why
Legal requirement. Fines up to 4% of turnover. Client trust. Audit readiness.

## Sources
- GDPR / Ukrainian Law "On Protection of Personal Data"
- docs/gdpr.md — phantom 2026-09-22: file never existed; source accepted at task start

# T-3302 · Staff Development and Training Tracking

- **Stage**: M6 (phase 35) · **Tags**: hr, frontend · **Complexity**: middle · **Depends on**: T-3300, T-3301
- **StoryPoints**: 5

## What

Tracking staff professional development, skill levels, internal certifications, training sessions, and performance reviews. Integration with scheduling to ensure qualified staff for specialized services.



## Implementation plan

- `apps/web/src/lib/api/staff.ts` — Staff skills and certifications tracking module implemented.
- `apps/web/src/lib/api/location-staff.ts` — Training schedule and attendance logged.
- `apps/admin/src/app/settings/staff-roles/staff-filters.tsx` — Integration with service assignment rules.
- `apps/web/src/lib/api/__tests__/location-staff.test.ts` — Proves: Staff skills and certifications tracking module implemented.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/api/__tests__/location-staff.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/api/__tests__/location-staff.test.ts` exit 0

## Why

Continuous staff development ensures high service quality and supports career progression within the network.

## Sources

- `docs/payroll.md`
- `docs/engineering-principles.md`

## Done

- [ ] Staff skills and certifications tracking module implemented
- [ ] Training schedule and attendance logged
- [ ] Integration with service assignment rules

## Risks

- [ ] **Adoption**: staff and managers failing to update training records regularly.

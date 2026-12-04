# T-151 · Feedback Surfaces

- **Stage**: M4 (phase 12) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-150
- **StoryPoints**: 5

## What

Cabinet/mobile: "Leave review" button on completed visit within window (FDB-WEB-01…05, FDB-MOB-*), "My reviews" with deletion; barber: reviews of own visits + own average (FDB-BAR-01…03); admin: list, filters, barber/admin reply (FDB-ADM-01…03; publication — phase 25 gate).

## Implementation plan

- `apps/api/src/feedback-surfaces/feedback-surfaces.module.ts` — All surfaces work; window is respected everywhere.
- `apps/api/src/feedback-surfaces/feedback-surfaces.policy.ts` — All surfaces work; window is respected everywhere.
- `apps/api/src/feedback-surfaces/feedback-surfaces.service.ts` — All surfaces work; window is respected everywhere.
- `apps/api/src/feedback-surfaces/public-aggregate.spec.ts` — Proves: All surfaces work; window is respected everywhere.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/feedback-surfaces/public-aggregate.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/feedback-surfaces/public-aggregate.spec.ts` exit 0

## Sources

- `FDB-WEB/MOB/BAR/ADM-01…05`; `admin-screens.md` (Reviews)

## Done

- [ ] All surfaces work; window is respected everywhere

## Risks

- [ ] **Privacy**: private reviews v1 — public projection only with consent (FDB-006)

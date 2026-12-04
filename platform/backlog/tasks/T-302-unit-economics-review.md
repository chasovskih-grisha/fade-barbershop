# T-302 · Unit economics review by dashboard data

- **Stage**: horizontal (monthly from M3) · **Tags**: —, backend · **Complexity**: — · **Dependencies**: T-110, T-111

## What

Founder monthly review by dashboard: revenue/day, load, average check, no-show rate, conversion, **leakage through discounts and loyalty** (DiscountLeakage — how much retention program costs); conclusions → priorities M4/M5 (what from retention/store to take next). Project goal — calibration of single point unit economics before scaling (phase 9).

## Requirement sources

- `ANL-006`, `ANL-ADM-01…06`; `network/unit-economics.md`; roadmap (v1 → network)

## Implementation plan

- `apps/api/src/reputation/domain/verified-review.ts` — Ritual launched; next phases decisions made based on data.
- `apps/api/src/feedback-surfaces/review-processing.policy.ts` — Ritual launched; next phases decisions made based on data.
- `apps/api/src/feedback-surfaces/review-processing.service.ts` — Ritual launched; next phases decisions made based on data.
- `apps/api/src/reputation/domain/verified-review-submission.spec.ts` — Proves: Ritual launched; next phases decisions made based on data.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/reputation/domain/verified-review-submission.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/reputation/domain/verified-review-submission.spec.ts` exit 0

## Done

- [ ] Ritual launched; next phases decisions made based on data

## Risks

- [ ] **Unit economics**: reconciliation with business plan; break-even 81 visits/month (revision 2026-09-21, OPEX 27,202 ₴)

# T-053q · Referral tracking book.fade.com.ua

- **Stage**: M4 (phase 14) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-053c, T-062
- **StoryPoints**: 5

## What

Referral tracking for quick-booking:
- Referral code from URL parameters
- Referral code validation
- Referral discount application
- Referral attribution tracking
- Integration with referral context (T-062)
- Referral link generation
- Attribution reporting

## Implementation plan

- `apps/admin/src/app/referrals/referral-model.ts` — Referral code parsing works.
- `apps/admin/src/app/referrals/referral-labels.ts` — Validation works.
- `apps/admin/src/app/referrals/referral-fixtures.ts` — Discount application works.
- `apps/admin/src/app/referrals/page.test.tsx` — Proves: Referral code parsing works.

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/referrals/page.test.tsx`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/referrals/page.test.tsx` exit 0

## Sources

- T-062 (campaign attribution)
- T-210 (referrals)
- ADR 0014 (referral logic)

## Done

- [ ] Referral code parsing works
- [ ] Validation works
- [ ] Discount application works
- [ ] Attribution tracking works
- [ ] Integration works
- [ ] Link generation works
- [ ] Reporting works

## Risks

- [ ] **Fraud**: fake referrals can be abused

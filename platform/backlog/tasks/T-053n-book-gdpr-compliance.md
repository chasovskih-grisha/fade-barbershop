# T-053n · GDPR compliance book.fade.com.ua

- **Stage**: M1 (phase 4) · **Tags**: backend, legal · **Complexity**: middle · **Depends on**: T-053c
- **StoryPoints**: 5

## What

GDPR compliance for quick-booking:
- Cookie consent banner
- Data access requests
- Data deletion requests
- Data export (GDPR data portability)
- Privacy policy integration
- Consent management
- Phone number privacy handling
- Right to be forgotten

## Implementation plan

- `apps/api/src/retention/domain/gdpr-compliance.service.ts` — Cookie banner works.
- `apps/api/src/scheduling/application/book-again-intent.ts` — Data access works.
- `apps/api/src/scheduling/application/book-appointment.fakes.ts` — Data deletion works.
- `apps/api/src/scheduling/application/book-again-intent.spec.ts` — Proves: Cookie banner works.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/book-again-intent.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/application/book-again-intent.spec.ts` exit 0

## Sources

- GDPR guidelines
- legal requirements
- ADR 0017 (shared session)

## Done

- [ ] Cookie banner works
- [ ] Data access works
- [ ] Data deletion works
- [ ] Data export works
- [ ] Privacy policy integrated
- [ ] Consent management works
- [ ] Phone privacy works
- [ ] Right to be forgotten works

## Risks

- [ ] **Legal changes**: GDPR may change

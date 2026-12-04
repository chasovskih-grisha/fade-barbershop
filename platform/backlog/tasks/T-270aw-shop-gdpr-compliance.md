# T-270aw · GDPR compliance shop.fade.com.ua

- **Stage**: M1 (phase 4) · **Tags**: backend, legal · **Complexity**: middle · **Depends on**: T-270x, T-053n pattern
- **StoryPoints**: 5

## What

GDPR compliance для online shop:
- Cookie consent banner
- Data access requests
- Data deletion requests
- Data export (GDPR data portability)
- Privacy policy integration
- Consent management
- Right to be forgotten

## Implementation plan

- `apps/api/src/retention/domain/gdpr-compliance.service.ts` — Cookie banner працює.
- `apps/api/src/shop/domain/shop-events.ts` — Data access працює.
- `apps/api/src/shop/application/shop.fakes.ts` — Data deletion працює.
- `apps/api/src/retention/gdpr-compliance.spec.ts` — Proves: Cookie banner працює.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/retention/gdpr-compliance.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/retention/gdpr-compliance.spec.ts` exit 0

## Sources

- T-053n (GDPR pattern)
- GDPR guidelines
- legal requirements

## Done

- [ ] Cookie banner працює
- [ ] Data access працює
- [ ] Data deletion працює
- [ ] Data export працює
- [ ] Privacy policy інтегровано
- [ ] Consent management працює
- [ ] Right to be forgotten працює

## Risks

- [ ] **Legal changes**: GDPR може змінитися

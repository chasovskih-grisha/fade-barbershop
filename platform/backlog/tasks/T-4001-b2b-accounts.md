# T-4001 · B2B Accounts

- **Stage**: M6 (phase 40) · **Tags**: backend, marketing · **Complexity**: middle · **Depends on**: T-060, T-090, T-3300
- **StoryPoints**: 18

## What
B2B: corporate accounts (companies), employees (invitation by email/domain), centralized billing (invoicing/corporate balance), team booking management, volume discounts, administrative dashboard for company managers.



## Implementation plan

- `apps/web/src/app/account/components/AccountShell.tsx` — Company domain model, database schema, and API endpoints.
- `apps/api/src/identity/domain/account.events.ts` — Employee invitation and membership management workflow.
- `apps/api/src/identity/application/admin-account.ts` — Centralized billing and invoice generation.
- `apps/web/src/app/account/components/__tests__/AccountShell.test.tsx` — Proves: Company domain model, database schema, and API endpoints.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/components/__tests__/AccountShell.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/account/components/__tests__/AccountShell.test.tsx` exit 0

## Why
Corporate clients (e.g., local businesses partnering for employee grooming benefits) require structured multi-user accounts and invoicing rather than individual credit card payments.

## Sources
- `docs/products.md`
- `company/business/README.md`

## Done
- [ ] Company domain model, database schema, and API endpoints
- [ ] Employee invitation and membership management workflow
- [ ] Centralized billing and invoice generation
- [ ] Corporate booking dashboard in admin/client portal
- [ ] Unit and integration tests for B2B permissions and billing

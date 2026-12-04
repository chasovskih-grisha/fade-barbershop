# T-270x · Customer accounts shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: junior · **Depends on**: T-270f, T-032
- **StoryPoints**: 3

## What

Customer accounts для online shop:
- Shared session with main site (ADR 0017)
- Order history in cabinet
- Saved addresses
- Payment methods (T-4433)
- Profile management
- Integration з web cabinet (T-032)
- Single sign-on

## Implementation plan

- `apps/web/src/app/account/components/AccountShell.tsx` — Shared session працює.
- `apps/web/src/app/account/useAccountName.ts` — Order history працює.
- `apps/web/src/lib/analytics/analytics-shop.ts` — Saved addresses працюють.
- `apps/web/src/app/account/components/__tests__/AccountShell.test.tsx` — Proves: Shared session працює.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/components/__tests__/AccountShell.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/account/components/__tests__/AccountShell.test.tsx` exit 0

## Sources

- T-032 (web cabinet)
- T-011 (shared session)
- ADR 0017 (domains)

## Done

- [ ] Shared session працює
- [ ] Order history працює
- [ ] Saved addresses працюють
- [ ] Payment methods працюють
- [ ] Profile management працює
- [ ] Integration працює
- [ ] SSO працює

## Risks

- [ ] **Session conflicts**: різні session cookies можуть конфліктувати

# T-2101a · Web Client Site Audit (6/18)

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux, high-risk · **Complexity**: senior · **Depends on**: T-030
- **StoryPoints**: 6

## What
UI/UX audit of public pages: home, /locations, /services, /barbers, /blog. Verify: content hierarchy, CTAs, navigation, forms, accessibility, performance. Document found issues with priorities.



## Implementation plan

- `apps/web/src/app/components/shell/PublicShell.tsx` — public shell: hierarchy, navigation and CTA wiring audited.
- `apps/web/src/app/components/shell/SiteHeader.tsx` — header nav, account link and mobile menu in the audit scope.
- `apps/web/src/app/components/shell/__tests__/PublicShell.test.tsx` — Proves: Audit completed.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/components/shell/__tests__/PublicShell.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/components/shell/__tests__/PublicShell.test.tsx` exit 0

## Why
The website is the main acquisition channel. UX issues directly impact conversion. The audit serves as the foundation for the remediation plan.

## Sources
- `web-screens.md`
- `docs/ux-guidelines.md` — real document from 2026-09-24 (verified minimum; expanded at task start)
- Lighthouse/PageSpeed

## Done
- [x] Audit completed
- [x] Priority report
- [x] Remediation mockups


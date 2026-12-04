# T-270a · Creation of shop application structure

- **Stage**: M5 (phase 27) · **Tags**: frontend, infra · **Complexity**: junior · **Depends on**: T-270
- **StoryPoints**: 3

## What

Creation of base Next.js application structure for online shop:
- Initialize Next.js app (app router)
- Configure shared design-system packages
- Setup routing structure (catalog, product, cart, checkout)
- Configure TypeScript and ESLint
- Setup Tailwind CSS integration
- Basic layout and shared components

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Next.js app initialized.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Next.js app initialized.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-270 (shop context)
- ADR 0017 (domains)
- packages/design-system

## Done

- [ ] Next.js app initialized
- [ ] Design-system packages configured
- [ ] Routing structure setup
- [ ] TypeScript configured
- [ ] Tailwind configured
- [ ] Basic layout works

## Risks

- [ ] **Shared packages**: shared package versions might conflict

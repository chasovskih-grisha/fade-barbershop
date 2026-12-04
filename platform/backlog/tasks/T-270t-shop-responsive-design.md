# T-270t · Responsive design shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: junior · **Depends on**: T-270c, T-4508
- **StoryPoints**: 3

## What

Responsive design for the online shop:
- Mobile-first approach
- Tablet optimization
- Desktop optimization
- Touch-friendly targets
- Adaptive grid layouts
- Mobile navigation menu
- Responsive images

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Mobile layout works perfectly.
- `apps/web/src/app/design-system/_components/DesignSystemBody.tsx` — Tablet layout optimized.
- `apps/web/src/app/design-system/_components/DesignSystemHeader.tsx` — Desktop layout works.
- `apps/web/src/app/booking/__tests__/booking-flow.responsive.test.tsx` — Proves: Mobile layout works perfectly.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/booking/__tests__/booking-flow.responsive.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/booking/__tests__/booking-flow.responsive.test.tsx` exit 0

## Sources

- T-4508 (public web shell)
- design-system.md (responsive breakpoints)
- ux-guidelines (mobile UX)

## Done

- [ ] Mobile layout works perfectly
- [ ] Tablet layout optimized
- [ ] Desktop layout works
- [ ] Touch targets ≥ 44×44px
- [ ] Adaptive grid works
- [ ] Mobile menu works
- [ ] Responsive images work

## Risks

- [ ] **UX fragmentation**: different experience across devices

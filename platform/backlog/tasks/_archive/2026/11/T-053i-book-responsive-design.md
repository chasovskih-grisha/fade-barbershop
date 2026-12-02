# T-053i · Responsive design book.fade.com.ua

- **Stage**: M1 (phase 4) · **Tags**: frontend · **Complexity**: junior · **Depends on**: T-053c, T-4508
- **StoryPoints**: 3

## What

Responsive design for quick-booking:
- Mobile-first approach
- Tablet optimization
- Desktop optimization
- Touch-friendly targets
- Adaptive grid layouts
- Mobile navigation menu
- Responsive step cards

## Sources

- T-4508 (public web shell)
- design-system.md (responsive breakpoints)
- ux-guidelines (mobile UX)

## Implementation plan

Paths:

- `apps/web/src/app/booking/steps/BarberCard.tsx`
- `apps/web/src/app/booking/steps/BarberStep.tsx`
- `apps/web/src/app/booking/steps/LocationStep.tsx`
- `apps/web/src/app/booking/steps/ServiceStep.tsx`
- `apps/web/src/app/booking/__tests__/booking-flow.responsive.test.tsx`

Checks:

- pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/booking/__tests__/booking-flow.responsive.test.tsx"

## Done

- [ ] Mobile layout works perfectly
- [ ] Tablet layout optimized
- [ ] Desktop layout works
- [ ] Touch targets ≥ 44×44px
- [ ] Adaptive grid works
- [ ] Mobile menu works
- [ ] Step cards responsive

## Risks

- [ ] **UX fragmentation**: different experience across devices

## QA

- `pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/booking/__tests__/booking-flow.responsive.test.tsx"` exit 0

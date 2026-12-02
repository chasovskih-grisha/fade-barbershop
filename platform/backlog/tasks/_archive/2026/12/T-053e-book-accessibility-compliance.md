# T-053e · Accessibility compliance book.fade.com.ua

- **Stage**: M1 (phase 4) · **Tags**: frontend, a11y · **Complexity**: junior · **Depends on**: T-053c, T-4510
- **StoryPoints**: 3

## What

Accessibility compliance for quick-booking:
- Keyboard navigation (tab order)
- ARIA attributes
- Focus indicators (T-4510b)
- Color contrast WCAG AA
- Screen reader support
- Skip links
- `lang="uk"` attribute (T-4510a)
- Focus management between steps

## Sources

- T-4510 (a11y harness)
- T-4510a–c (a11y slices)
- WCAG 2.2 guidelines

## Implementation plan

Paths:

- `apps/web/src/app/booking/BookingHeader.tsx`
- `apps/web/src/app/booking/steps/LocationStep.tsx`
- `apps/web/src/app/booking/__tests__/booking-flow.headings.test.tsx`

Checks:

- pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/booking/__tests__/booking-flow.headings.test.tsx"

## Done

- [ ] Keyboard navigation works
- [ ] ARIA attributes present
- [ ] Focus indicators work
- [ ] Color contrast WCAG AA
- [ ] Screen reader works
- [ ] Skip links work
- [ ] lang="uk" present
- [ ] Focus management works
- [ ] axe-core score 100

## Risks

- [ ] **Browser compatibility**: different browsers behave differently

## QA

- `pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/booking/__tests__/booking-flow.headings.test.tsx"` exit 0

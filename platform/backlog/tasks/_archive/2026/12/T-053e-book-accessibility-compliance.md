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

## Implementation plan

- `apps/web/src/app/account/appointments/book-again.ts` — Keyboard navigation works.
- `apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx` — Proves: Keyboard navigation works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx` exit 0

## Sources

- T-4510 (a11y harness)
- T-4510a–c (a11y slices)
- WCAG 2.2 guidelines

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

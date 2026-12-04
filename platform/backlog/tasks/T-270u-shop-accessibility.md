# T-270u · Accessibility shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, a11y · **Complexity**: junior · **Depends on**: T-270c, T-4510
- **StoryPoints**: 3

## What

Accessibility для online shop:
- Keyboard navigation
- Screen reader support
- ARIA attributes
- Focus indicators (T-4510b)
- Color contrast WCAG AA
- Skip links
- `lang="uk"` attribute (T-4510a)
- Alt text for images

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Keyboard navigation працює.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Keyboard navigation працює.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-4510 (a11y harness)
- T-4510a–c (a11y slices)
- WCAG 2.2 guidelines

## Done

- [ ] Keyboard navigation працює
- [ ] Screen reader працює
- [ ] ARIA attributes присутні
- [ ] Focus indicators працюють
- [ ] Color contrast WCAG AA
- [ ] Skip links працюють
- [ ] Alt text присутній
- [ ] axe-core score 100

## Risks

- [ ] **Browser compatibility**: різні браузери поводяться по-різному

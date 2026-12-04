# T-270ac · Dark mode shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: junior · **Depends on**: T-270c, T-4515
- **StoryPoints**: 3

## What

Dark mode for the online shop:
- System preference detection
- Manual toggle
- Persistent preference
- Design tokens for dark theme
- Smooth transitions
- Product image dark mode variants

## Implementation plan

- `apps/web/scripts/dark-mode-audit.mjs` — System preference works.
- `apps/web/src/lib/analytics/analytics-shop.ts` — Manual toggle works.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: System preference works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-4515 (dark-first theme)
- design-system.md (dark tokens)
- ux-guidelines (dark mode UX)

## Done

- [ ] System preference works
- [ ] Manual toggle works
- [ ] Persistent preference
- [ ] Dark tokens are correct
- [ ] Transitions are smooth
- [ ] Image variants work

## Risks

- [ ] **Consistency**: different experience across devices

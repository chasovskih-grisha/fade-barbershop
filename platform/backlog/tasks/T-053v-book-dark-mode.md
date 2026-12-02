# T-053v · Dark mode fade.com.ua/booking

- **Stage**: M5 (phase 26) · **Tags**: frontend · **Complexity**: junior · **Depends on**: T-053c, T-4515
- **StoryPoints**: 3

## What

Dark mode for quick-booking:
- System preference detection (prefers-color-scheme)
- Manual toggle (sun/moon icon)
- Persistent preference (localStorage)
- Design tokens for dark theme (T-4515)
- Smooth transition animations

## Sources

- T-4515 (dark-first theme)
- design-system.md (dark tokens)
- ux-guidelines (dark mode UX)

## Done

- [x] System preference works
- [x] Manual toggle works
- [x] Persistent preference
- [x] Dark tokens are correct
- [x] Smooth transitions

## Risks

- [ ] **Consistency**: varying experience across different devices

## Implementation plan

- `apps/web/src/app/hooks/useThemePreference.ts` — system preference detection feeding the booking screens.
- `apps/web/src/app/booking/BookingHeader.tsx` — booking header renders in the resolved theme, not a fixed light palette.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/booking/__tests__/booking-flow.a11y.test.tsx`

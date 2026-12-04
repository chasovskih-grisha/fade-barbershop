# T-053ax · Embeddable widget book.fade.com.ua

- **Stage**: M1 (phase 3) · **Tags**: frontend, integration · **Complexity**: middle · **Depends on**: T-053, T-4541
- **StoryPoints**: 5

## What

Embeddable widget for quick-booking:
- iframe embed support for external partner sites
- Size & layout customization options
- Color theme alignment with host site or brand
- Widget API for external communication
- Integration with deep link context (T-4541)
- Widget analytics and telemetry
- Mobile-responsive widget behavior

## Implementation plan

- `apps/web/src/components/widget/EmbeddableWidget.tsx` — iframe embed works.
- `apps/web/public/fade-widget.js` — Size customization works.
- `apps/web/src/app/account/appointments/book-again.ts` — Color customization works.
- `apps/web/src/components/widget/__tests__/EmbeddableWidget.test.tsx` — Proves: iframe embed works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/components/widget/__tests__/EmbeddableWidget.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/components/widget/__tests__/EmbeddableWidget.test.tsx` exit 0

## Sources

- T-053 (quick-booking context)
- T-4541 (deep links)
- widget best practices

## Done

- [ ] iframe embed works
- [ ] Size customization works
- [ ] Color customization works
- [ ] Widget API works
- [ ] Integration works
- [ ] Analytics work
- [ ] Responsive design works

## Risks

- [ ] **Cross-origin**: iframe cross-origin state and cookie handling issues.

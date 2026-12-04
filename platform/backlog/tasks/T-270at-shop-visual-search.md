# T-270at · Visual search shop.fade.com.ua

- **Stage**: M6 (phase 40) · **Tags**: frontend, ml · **Complexity**: senior · **Depends on**: T-270z, T-050
- **StoryPoints**: 8

## What

Visual search for online shop:
- Photo upload button
- Image recognition (T-050)
- Similar product matching
- Color-based search
- Style-based matching
- Visual category detection
- Accessibility enhancement

## Implementation plan

- `apps/web/playwright.visual.config.ts` — Photo upload works.
- `apps/web/src/lib/analytics/analytics-shop.ts` — Image recognition works.
- `apps/web/playwright.visual.config.test.ts` — Proves: Photo upload works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/playwright.visual.config.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/playwright.visual.config.test.ts` exit 0

## Sources

- T-050 (AI context)
- T-270z (search functionality)
- visual search best practices

## Done

- [ ] Photo upload works
- [ ] Image recognition works
- [ ] Similar products are found
- [ ] Color search works
- [ ] Style matching works
- [ ] Category detection works
- [ ] Accessibility enhanced

## Risks

- [ ] **Accuracy**: visual search may be imprecise

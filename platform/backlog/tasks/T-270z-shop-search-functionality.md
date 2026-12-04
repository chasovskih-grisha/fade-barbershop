# T-270z · Search functionality shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270c, T-270
- **StoryPoints**: 5

## What

Search functionality for online shop:
- Product search bar
- Autocomplete suggestions
- Advanced filters (price range, brand, category)
- Search history
- Popular searches
- Search analytics
- Integration with catalog context

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Search bar works.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Search bar works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-270 (shop context)
- T-024 (catalog)
- search best practices

## Done

- [ ] Search bar works
- [ ] Autocomplete works
- [ ] Advanced filters work
- [ ] Search history works
- [ ] Popular searches work
- [ ] Analytics work
- [ ] Integration works

## Risks

- [ ] **Performance**: search may be slow on a large catalog

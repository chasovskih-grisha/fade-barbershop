# T-270au · Fragrance notes shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-270d, T-270
- **StoryPoints**: 5

## What

Fragrance notes for the online shop:
- Fragrance notes display (top/middle/base)
- Scent profile visualization
- Fragrance family categorization
- Scent intensity rating
- Longevity information
- Seasonal recommendations
- Integration with the catalog

## Implementation plan

- `apps/admin/src/app/clients/[id]/use-client-notes.ts` — Notes display works.
- `apps/web/src/lib/analytics/analytics-shop.ts` — Profile visualization works.
- `apps/api/src/crm/infrastructure/admin-client-notes.controller.ts` — Family categorization works.
- `apps/web/src/app/account/saved-note-quote.test.tsx` — Proves: Notes display works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/saved-note-quote.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/account/saved-note-quote.test.tsx` exit 0

## Sources

- T-270 (shop context)
- fragrance industry standards
- product specifications

## Done

- [ ] Notes display works
- [ ] Profile visualization works
- [ ] Family categorization works
- [ ] Intensity rating works
- [ ] Longevity info works
- [ ] Seasonal recommendations work
- [ ] Integration works

## Risks

- [ ] **Subjectivity**: fragrance description can be subjective

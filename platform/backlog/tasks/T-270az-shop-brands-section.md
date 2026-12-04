# T-270az · Brands section shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend · **Complexity**: junior · **Depends on**: T-270c, T-270
- **StoryPoints**: 3

## What

Brands section для online shop:
- Brand listing page
- Brand detail page
- Brand logo display
- Brand filtering
- Brand search
- Brand-specific products
- Brand analytics

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Brand listing працює.
- `apps/web/src/app/account/section-save-message.ts` — Brand detail працює.
- `apps/admin/src/app/bookings/phone/slot-section.tsx` — Logo display працює.
- `apps/web/src/app/account/section-save-messages.test.tsx` — Proves: Brand listing працює.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/section-save-messages.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/account/section-save-messages.test.tsx` exit 0

## Sources

- T-270 (shop context)
- e-commerce best practices
- design-system.md

## Done

- [ ] Brand listing працює
- [ ] Brand detail працює
- [ ] Logo display працює
- [ ] Filtering працює
- [ ] Search працює
- [ ] Brand products працюють
- [ ] Analytics працюють

## Risks

- [ ] **Content**: brand logos і описи треба підтримувати

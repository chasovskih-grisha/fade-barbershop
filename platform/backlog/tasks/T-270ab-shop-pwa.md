# T-270ab · PWA support shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, pwa · **Complexity**: middle · **Depends on**: T-270c, T-053k pattern
- **StoryPoints**: 5

## What

PWA support for online shop:
- Service Worker for offline functionality
- Install prompt for home screen
- Manifest.json
- Offline cache for product pages
- Background sync for cart/orders
- Push notifications for order updates
- Add to home screen CTA

## Implementation plan

- `apps/web/src/lib/pwa.ts` — Service Worker registered.
- `apps/web/src/lib/pwa-install.ts` — Install prompt works.
- `apps/web/src/lib/analytics/analytics-shop.ts` — Manifest correct.
- `apps/web/src/lib/__tests__/pwa-install.test.ts` — Proves: Service Worker registered.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/pwa-install.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/__tests__/pwa-install.test.ts` exit 0

## Sources

- T-053k (PWA pattern)
- PWA best practices
- design-system.md (PWA tokens)

## Done

- [ ] Service Worker registered
- [ ] Install prompt works
- [ ] Manifest correct
- [ ] Offline cache works
- [ ] Background sync works
- [ ] Push notifications work
- [ ] Add to home screen works

## Risks

- [ ] **Browser support**: iOS limits PWA

# T-053k · PWA support book.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, pwa · **Complexity**: middle · **Dependencies**: T-053c
- **StoryPoints**: 5

## What

PWA support for quick-booking:
- Service Worker for offline functionality
- Install prompt for home screen
- Manifest.json
- Offline cache for booking steps
- Background sync for pending bookings
- Push notifications for reminders
- Add to home screen CTA

## Requirement sources

- T-053 (quick-booking context)
- PWA best practices
- design-system.md (PWA tokens)

## Done

- [x] Service Worker registered (T-5027, `apps/web/src/lib/pwa.ts`)
- [x] Install prompt works (`PwaInstallPrompt` + `lib/pwa-install.ts`, 2026-12-03)
- [x] Manifest correct (`apps/web/public/manifest.webmanifest`)
- [x] Offline cache works (`apps/web/public/sw.js` app shell + catalog GETs)
- [ ] Background sync for pending bookings
- [ ] Push notifications for reminders
- [x] Add to home screen works (`PwaInstallPrompt` CTA + `appinstalled` handling)

## Implementation plan

- Owned paths: `apps/web/src/app/components/PwaInstallPrompt.tsx`, `apps/web/src/lib/pwa-install.ts`, `apps/web/src/app/booking/layout.tsx`
- Tests: `apps/web/src/app/components/__tests__/pwa-install-prompt.test.tsx`, `apps/web/src/lib/__tests__/pwa-install.test.ts`

Checks:
- `pnpm --filter @fade/web exec jest src/lib/__tests__/pwa-install.test.ts src/app/components/__tests__/pwa-install-prompt.test.tsx`
## Risks

- [ ] **Browser support**: iOS limits PWA

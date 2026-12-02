---
id: T-5110
title: "Progressive Web App (PWA) Instant Booking & Native Share Extensions"
status: todo
sp: 5
priority: medium
category: frontend
phase: 10
milestone: M2
source: "—"
---
# T-5110 · Progressive Web App (PWA) Instant Booking & Native Share Extensions

- **Stage**: M2 (phase 10) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-053
- **StoryPoints**: 5

## What

Enhanced web application into an installable PWA with service worker caching for instant offline load, web push notifications, and native share sheet integration for haircut portfolio styles. Lowers friction for users who prefer not to download a native app.

## Why

Lowers app store friction. Users can install the shop's booking app to their home screen without App Store/Play Store review process. PWA provides native-like performance with zero download barrier.

## Acceptance Criteria

- [ ] Service worker caching strategy for core static assets and API response shell
- [ ] Web App Manifest configured with icons, shortcuts, and standalone display mode
- [ ] Lighthouse PWA audit score of 100%
- [ ] Web push notifications for appointment reminders and offers
- [ ] Native share sheet integration for portfolio styles

## Implementation plan

- `apps/web/src/app/service-worker.ts` — PWA service worker registration.
- `apps/web/src/app/web-app-manifest.json` — Web App Manifest configuration.
- `apps/web/src/app/__tests__/pwa-audit.test.ts` — PWA audit tests.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/__tests__/pwa-audit.test.ts`

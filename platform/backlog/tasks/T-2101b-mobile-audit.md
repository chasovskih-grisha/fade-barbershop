# T-2101b · Mobile Application Audit (6 SP)

- **Stage**: M5 (phase 30) · **Tags**: mobile, ux, high-risk · **Complexity**: senior · **Depends on**: T-070
- **StoryPoints**: 6

## What

UI/UX audit of the mobile app: shell, tabs, booking flow, cabinet, profile. Verify: gestures, navigation, loading states, offline, push, biometrics. iOS/Android specifics.



## Implementation plan

- `apps/mobile/src/app/_layout.tsx` — shell and tabs: gesture, navigation and loading-state audit surface.
- `apps/mobile/src/app/index-home.tsx` — home shell, offline list and account entry in the audit scope.
- `apps/mobile/src/app/client-shell.test.tsx` — Proves: Audit completed — docs/mobile-audit.md.

Checks:
- `pnpm --filter @fade/mobile exec jest apps/mobile/src/app/client-shell.test.tsx`

## QA

- `pnpm --filter @fade/mobile exec jest apps/mobile/src/app/client-shell.test.tsx` exit 0

## Why

Mobile app is the primary channel for clients. Native UX is critical for retention. Different platforms — different expectations.

## Sources

- `client-screens.md`
- docs/ux-guidelines.md — real document from 2026-09-24 (verified minimum; expanded at task start)
- HIG / Material Design

## Done

- [x] Audit completed — `docs/mobile-audit.md`
- [x] Prioritized report — P0/P1/P2 з посиланням на файл і рядок
- [x] Fix mockups — план ремедіації, 7 слайсів у `docs/mobile-audit.md`


# T-2102 · Responsive Layouts (16 SP)

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux, high-risk · **Complexity**: senior · **Depends on**: T-030, T-032, T-070
- **StoryPoints**: 16

## What

Verify all screens on various devices: mobile (iOS/Android), tablets, desktop. Fix layout bugs, inconsistent margins, element overlaps. Add media queries for new sizes.



## Implementation plan

- `apps/web/src/app/layout.tsx` — Verify all screens on various devices: mobile (iOS/Android), tablets, desktop.
- `apps/admin/src/app/layout.tsx` — Verify all screens on various devices: mobile (iOS/Android), tablets, desktop.
- `apps/web/src/app/login/layout.tsx` — Verify all screens on various devices: mobile (iOS/Android), tablets, desktop.
- `apps/api/src/notifications/application/primitives/email-layout.spec.ts` — Proves: Verify all screens on various devices: mobile (iOS/Android), tablets, desktop.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/primitives/email-layout.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/primitives/email-layout.spec.ts` exit 0

## Why

User interface must work everywhere. Responsiveness is critical for mobile app and website.

## Sources

- Screen specifications
- docs/responsive-guidelines.md — phantom 2026-09-22: file never existed; source is accepted at task start

## Dependencies

- T-2102a (mobile screens)
- T-2102b (desktop screens)
- T-2102c (tablets)

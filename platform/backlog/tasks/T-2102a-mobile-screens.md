# T-2102a · Mobile Screens (5/16)

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux · **Complexity**: middle · **Depends on**: T-030, T-070
- **StoryPoints**: 5

## What
Verify and fix responsiveness on mobile devices (320px–480px): viewport, touch targets, fonts, spacing, navigation, forms, modals. iOS Safari / Chrome Android specifics.



## Implementation plan

- `docs/responsive-guidelines.md` — 320px/375px/414px passed.
- Touch targets ≥48px.
- Zero horizontal scroll.

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why
Most traffic is mobile. Poor mobile UX means lost clients. Touch-first approach.

## Sources
- docs/responsive-guidelines.md — phantom 2026-09-22: file never existed; source is accepted at task start
- BrowserStack / real devices

## Done
- [ ] 320px/375px/414px passed
- [ ] Touch targets ≥48px
- [ ] Zero horizontal scroll

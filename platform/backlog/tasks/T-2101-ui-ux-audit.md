# T-2101 · UI/UX Audit and Polish (18/18)

- **Stage**: M5 (phase 30) · **Tags**: frontend, ux, high-risk · **Complexity**: senior · **Depends on**: T-004, T-030, T-032
- **StoryPoints**: 18

## What
Conduct a UI/UX audit of all screens: client website, mobile app, admin panel, barber panel. Identify usability, consistency, and hierarchy flaws. Create a remediation plan.



## Implementation plan

- `apps/web/scripts/wcag-audit.mjs` — Conduct a UI/UX audit of all screens: client website, mobile app, admin panel, barber panel.
- `apps/web/scripts/dark-mode-audit.mjs` — Conduct a UI/UX audit of all screens: client website, mobile app, admin panel, barber panel.

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why
User interface is the first impression. The audit will find issues before release. The remediation plan is for work distribution.

## Sources
- UI/UX specifications
- Styleguide (selected screens)
- `docs/ux-guidelines.md` — real document from 2026-09-24 (verified minimum; expands at task start)

## dependencies
- T-2101a (client website)
- T-2101b (mobile app)
- T-2101c (admin panel)

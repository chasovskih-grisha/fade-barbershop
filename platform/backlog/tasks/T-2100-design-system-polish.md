# T-2100 · Design system polish (20/20)

- **Stage**: M5 (phase 30) · **Tags**: design, high-risk · **Complexity**: senior · **Dependencies**: T-004
- **StoryPoints**: 20

## What

Bring design system to production: verify all tokens, components, spacing, typography. Update palette by brand name. Add dark theme. Ensure all components support both themes.



## Implementation plan

- `docs/design-system.md` — Bring design system to production: verify all tokens, components, spacing, typography.

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why

Unified look everywhere. Dark theme — for admin and mobile. Brand name — FADE approved, but palette may be improved.

## Requirement sources

- `docs/design-system.md`
- `brand/color-type.md`
- Style guide (selected screens)

## Dependencies

- T-2100a (tokens and theme)
- T-2100b (core components)
- T-2100c (screen probes)
- T-2100d (documentation and guides)

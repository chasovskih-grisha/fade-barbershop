# T-4507d · Avatar (2/8)

- **Stage**: M1 (phase 2) · **Tags**: frontend, design · **Complexity**: junior · **Dependencies**: T-004, T-4506
- **StoryPoints**: 2

## What

`Avatar` in `packages/ui`: photo JS-img with fallback to initials (token-colors from text), sizes from token scale, round/square variants, status indicator (online etc.) by status map. Fallback — mandatory (broken load doesn't give "empty hole").

## Implementation plan

- `packages/ui/src/Avatar.tsx` — Avatar in packages/ui (photo → initials → icon fallback).
- `packages/ui/src/avatar-a11y.ts` — Sizes/colors from tokens, no hex in screen code.
- `packages/ui/src/avatar-models.ts` — Unit tests (photo, fallback, status indicator).
- `packages/ui/src/Avatar.test.tsx` — Proves: Avatar in packages/ui (photo → initials → icon fallback).

Checks:
- `pnpm --filter @fade/ui exec jest packages/ui/src/Avatar.test.tsx`

## QA

- `pnpm --filter @fade/ui exec jest packages/ui/src/Avatar.test.tsx` exit 0

## Why

Client/barber photos (CRM cards, catalog, chat) need single avatar; local copies break AGENTS gate. Icons from T-4506 used as fallback placeholder (user icon), not hex.

## Requirement sources

- `docs/admin/16-shared.md` (client card, photo)
- `docs/design-system.md` §Components, §Tokens (radii, colors)
- `docs/components/` (component README pattern)

## Done

- [x] Avatar in `packages/ui` (photo → initials → icon fallback)
- [x] Sizes/colors from tokens, no hex in screen code
- [x] Unit tests (photo, fallback, status indicator)

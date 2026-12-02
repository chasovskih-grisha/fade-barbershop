# T-4870 · The barber directory and the profile name their controls

- **Stage**: M5 (phase 30) · **Tags**: mobile, ux, a11y · **Complexity**: junior · **Depends on**: T-4859, T-4860, T-4867
- **StoryPoints**: 6

## What

After the layout tasks, every control on these surfaces has a visible name, the name is not repeated by a second label, and focus follows the visual order. Slices: website (T-4870a), app (T-4870b).

The app profile closes the app side: «Звична локація і барбер» now stands on the profile screen, each of its chips, «Зберегти звичне місце» and «Очистити звичне місце» carry a name for a screen reader, and the card talks to the real `PATCH /identity/profile/usual-chair` instead of a client that did not exist.

## Why

A directory of people that a screen reader cannot tell apart is a directory for one kind of guest.

## Sources

- `apps/web/src/app/barbers/page.tsx`
- `apps/web/src/app/barbers/BarberCard.tsx`
- `apps/mobile/src/app/(client)/account/profile/index.tsx`
- T-4510 (the harness). This task is the names on these routes

## Implementation plan

- `apps/mobile/src/lib/api/identity.ts` — the usual-chair client is exported from the identity client, so the profile keeps one import surface
- `apps/mobile/src/lib/api/usual-chair.ts` — the real PATCH and its `UsualChair` type
- `apps/mobile/src/app/(client)/account/profile/index.tsx` — the card stands on the profile screen with the pair the server returned
- `apps/mobile/src/app/(client)/account/profile/usual-chair-card.tsx` — a late server answer becomes the shown choice while the client has not touched the chips
- `apps/mobile/src/lib/api/usual-chair.test.ts` — the request the card makes
- `apps/mobile/src/lib/api/studio-roster.test.ts` — the directory fixtures spread as objects
- `apps/mobile/src/app/(client)/account/profile/index.test.tsx` — the profile's controls, read by name

Checks:

- `pnpm --filter mobile typecheck`
- `pnpm --filter mobile exec jest --testPathPattern "apps/mobile/src/lib/api/usual-chair.test.ts|apps/mobile/src/app/\(client\)/account/profile/index.test.tsx"`

## Done

- [x] T-4870a is done
- [x] T-4870b is done
- [x] The app profile renders the usual-chair card, every control on it has a name, and `pnpm --filter mobile typecheck` exits 0

## Risks

- [ ] **Labels that move the layout.** This task renames. It does not reorder regions

## Out of scope

- The axe harness and the skip link (T-4510, T-4510b)

## Implementation notes

- apps/mobile/src/app/(client)/account/profile/index.test.tsx
- apps/mobile/src/app/(client)/account/profile/index.tsx
- apps/mobile/src/app/(client)/account/profile/usual-chair-card.test.tsx
- apps/mobile/src/app/(client)/account/profile/usual-chair-card.tsx
- apps/mobile/src/lib/api/identity.ts
- apps/mobile/src/lib/api/studio-roster.test.ts
- apps/mobile/src/lib/api/usual-chair.test.ts

## QA

- `pnpm --filter mobile typecheck` exit 0
- `pnpm --filter mobile exec jest --testPathPattern "apps/mobile/src/lib/api/usual-chair.test.ts|apps/mobile/src/app/\(client\)/account/profile/index.test.tsx"` exit 0

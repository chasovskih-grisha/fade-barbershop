# T-4734a · Specify the visit count

- **Stage**: M1 (phase 3) · **Tags**: frontend, ux · **Complexity**: junior · **Depends on**: T-4734
- **StoryPoints**: 2

## What

Add the line to `docs/web-cabinet-screens.md` §2 under the account section, and point `docs/client-screens.md` §5 at it.

- «Візитів: N» from past visits.
- Zero stays visible.
- Load failure hides the line.
- It is not a list and not the next-visit card.

## Why

A count without the zero rule gets hidden for new clients, and a count without the error rule shows a confident zero when the request failed.

## Sources

- T-4734
- `docs/web-cabinet-screens.md` §2

## Done

- [x] §2 states the sentence, zero, and the error
- [x] §5 points at §2
- [x] `pnpm docs:validate` reports no new error from these files (7 pre-existing errors unchanged: 6× status «qa», 1× unescaped `|` in m5)

## Risks

- [ ] **Counting upcoming visits.** N is past visits only

## Implementation plan

- `apps/web/src/app/account/AccountProfileCard.tsx` — «Візитів: N» from past visits; zero stays visible, load failure hides the line.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/visit-count.test.tsx`

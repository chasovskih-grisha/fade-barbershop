# T-4731a · Specify the saved-note quote

- **Stage**: M1 (phase 3) · **Tags**: frontend, ux · **Complexity**: junior · **Depends on**: T-4731
- **StoryPoints**: 2

## What

Add the quote to `docs/web-cabinet-screens.md` §2 under preferences, and point `docs/client-screens.md` §5 at it.

- Read-only.
- Content is the last saved lines, joined as the client wrote them.
- Empty: «Майстер ще нічого не побачить».
- Unsaved edits do not change it.

## Why

The hint promises the barber will see the text. The spec never shows which text.

## Sources

- T-4731
- `docs/web-cabinet-screens.md` §2

## Done

- [x] §2 describes the quote and the empty sentence
- [x] §5 points at §2
- [x] `pnpm docs:validate` reports no new error from these files (7 pre-existing errors unchanged: 6× status «qa», 1× unescaped `|` in m5)

## Risks

- [ ] **A preview of the draft.** The spec says saved lines only

## Implementation plan

- `apps/web/src/app/account/AccountPreferencesCard.tsx` — the saved-note quote «Цей текст побачить ваш майстер перед візитом» on both surfaces.
- `apps/web/src/app/account/preferences.ts` — the note limit the quote sits under: 20 lines, 100 characters.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/account/saved-note-quote.test.tsx`

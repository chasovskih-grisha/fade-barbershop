# T-4475 · FAQ Pages + Schema.org

- **Stage**: M5 (phase 10) · **Tags**: backend, content · **Complexity**: junior · **Depends on**: T-031, T-2600a
- **StoryPoints**: 3

## What

FAQ section (embedded question pages): editorial Q&A by services/locations, blocks on service page, Schema.org FAQ (JSON-LD) with limitation "FAQ too do" (Google guidelines), theme control.



## Implementation plan

- FAQ editor, block on service pages (shared questions).
- JSON-LD FAQ with validation (not more than 3 blocks/page).
- Test: FAQ change ≠ page draft change.

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why

"How much costs", "do I need appointment", "quarantine" — comfortable answers without support; + SEO demo FAQ in snippet.

## Sources

- content README; web-screens.md; T-031 (pages), T-2600a (SEO); Google FAQ guidelines

## Done

- [ ] FAQ editor, block on service pages (shared questions)
- [ ] JSON-LD FAQ with validation (not more than 3 blocks/page)
- [ ] Test: FAQ change ≠ page draft change

## Risks

- [ ] **Spam**: FAQ does not duplicate service pages — canonical link to main page

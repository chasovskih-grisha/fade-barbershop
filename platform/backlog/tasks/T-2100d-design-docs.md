# T-2100d · Documentation і гайди (5/20)

- **Stage**: M5 (phase 30) · **Tags**: frontend, docs · **Complexity**: junior · **Depends on**: T-2100a, T-2100b, T-2100c
- **StoryPoints**: 5

## What
Update документацію дизайн-системи: токени, компоненти, патерни, do/don't, migration guide. Add приклади використання для кожного компонента. Storybook з контрольними прикладами.



## Implementation plan

- `packages/ui/stories` — Documentation оновлена.
- `packages/ui/stories/stories.spec.ts` — Proves: Documentation оновлена.

Checks:
- `pnpm --filter @fade/ui exec jest packages/ui/stories/stories.spec.ts`

## QA

- `pnpm --filter @fade/ui exec jest packages/ui/stories/stories.spec.ts` exit 0

## Why
Команда має єдине джерело правди. Documentation прискорює онбордінг. Storybook — для візуального рев'ю.

## Sources
- `docs/design-system.md`
- `packages/ui/stories/`

## Done
- [ ] Documentation оновлена
- [ ] Storybook готовий
- [ ] Migration guide є

## dependencies
- T-2100 (батьківська: поліровка дизайн-системи — фіналізується після цього слайса)
- T-2300b (фронтенд блогу — споживає оновлені компоненти)

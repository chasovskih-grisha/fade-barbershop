# T-5015a · Таксономія Amplitude: виконувана перевірка подій

- **Stage**: M2 · **Tags**: backend, analytics · **Complexity**: junior · **Depends on**: T-4576
- **StoryPoints**: 2

## What

Один модуль `apps/api/src/analytics/event-taxonomy.ts` з переліком імен подій і обов'язкових
властивостей (snake_case, префікс домену), який імпортує код, що шле події, плюс тест, що валить
складання, коли подія йде поза таксономією або без обов'язкової властивості.

## Implementation plan

- `apps/api/src/analytics/event-taxonomy.ts` — Імена подій і властивості живуть у типізованій мапі, а не в рядках по файлах.
- `apps/api/src/analytics/domain/amplitude-events.spec.ts` — Proves: Імена подій і властивості живуть у типізованій мапі, а не в рядках по файлах.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/analytics/domain/amplitude-events.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/analytics/domain/amplitude-events.spec.ts` exit 0

## Why

T-4576 описує таксономію лише в markdown, тому його `## Implementation plan` не міг назвати жодної
виконуваної перевірки — звідси дефект T-5015. Код-джерело правди дає T-4576 справжній `Checks:`.

## Sources

- T-4576; T-5015
- `apps/api/src/analytics` — наявний трекер подій

## Done

- [ ] Імена подій і властивості живуть у типізованій мапі, а не в рядках по файлах
- [ ] Тест валить подію поза таксономією і подію без обов'язкової властивості
- [ ] `apps/api/src/analytics` імпортує мапу замість літералів

## Out of scope

- Сам акаунт Amplitude і ключ (T-4575)

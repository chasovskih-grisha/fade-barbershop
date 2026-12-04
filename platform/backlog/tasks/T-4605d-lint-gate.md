# T-4605d · Лінтер-гейт на суфікс (3/19)

- **Stage**: M6 (phase 40) · **Tags**: frontend, quality · **Complexity**: senior · **Depends on**: T-4605a, T-4605b, T-4605c
- **StoryPoints**: 3

## What

Slice 4/5 епіка T-4605. Активувати правило, яке забороняє суфікс `Dto`/`DTO` в ідентифікаторах і в іменах файлів `apps/` і `packages/`, щоб конвенція з T-4605a не зникла через два тижні.

Стан на 2026-09-28: жодного правила імені в жодному з 5 `.eslintrc.js` (root + 4 застосунки) none; `eslint-plugin-nestjs@^1.2.3` встановлений, але не підключений; `naming-convention` в жодній конфігурації none. Варіант — `@typescript-eslint/naming-convention` з `selector: typeLike` і забороною суфікса + окреме правило на filenames (або `no-restricted-syntax` над `TSInterfaceDeclaration`/`TSTypeAliasDeclaration`, якщо не хочеться розширювати plugin). Гейт має працювати в CI (`pnpm lint`), не локально.

Правка специфікацій — окремий Slice **T-4605e**.



## Implementation plan

- `apps/web/scripts/copy-lint.mjs` — Тестовий файл FooDto і файл foo.dto.ts падають на pnpm lint; перевірено на CI-job, не лише локально.
- `apps/web/src/app/barber/barber-auth-gate.tsx` — Гейт поширений на apps/api, apps/web, apps/admin, apps/mobile і packages/contracts (усі 5 конфігурацій).
- `apps/web/src/app/barber/barber-auth-gate.test.tsx` — Proves: Тестовий файл FooDto і файл foo.dto.ts падають на pnpm lint; перевірено на CI-job, не лише локально.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/barber/barber-auth-gate.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/barber/barber-auth-gate.test.tsx` exit 0

## Why

Без гейту це не Refactor, а косметика: конвенція живе доти, доки її тримає пам'ять автора. Наступний ендпоінт (T-250, T-4553, T-4558) поверне `Dto` без жодного конфлікту — просто тому, що ніхто не підкаже.

## Sources

- `docs/engineering-principles.md` (ADR 0019: жорсткі гейти лінтера)
- `docs/review-checklist.md`
- T-4605a (ADR з правилом)

## Done

- [ ] Тестовий файл `FooDto` і файл `foo.dto.ts` падають на `pnpm lint`; перевірено на CI-job, не лише локально
- [ ] Гейт поширений на `apps/api`, `apps/web`, `apps/admin`, `apps/mobile` і `packages/contracts` (усі 5 конфігурацій)
- [ ] Правило з ADR коротко описано в `docs/engineering-principles.md`, щоб наступний розробник не виводив конвенцію знову
- [ ] Зафіксований baseline `pnpm lint` (див. risks) — гейт не додав жодної нової помилки
- [ ] `pnpm docs:validate` зелений

## Risks

- **Гейт ламає не-green репозиторій.** `pnpm lint` у `apps/api` вже падає на pre-existing помилках (журнал 2026-09-28). Активувати правило треба так, щоб CI не перетворився на «нічого не проходить»: обмежити правило новою конвенцією, а не загальним quality-гейтом, і зафіксувати baseline.
- **Правило без сірої зони — технічний борг.** Якщо заборона абсолютна, вона зачепить зовнішні типи сторонніх бібліотек і згенеровані файли. Потрібні винятки для `node_modules`, `dist`, `**/generated/**` (вже є в `ignorePatterns`) і для чужих типів, які реекспортуються.

## dependencies

- T-4605a (правило має бути зафіксоване, перш ніж його кодувати)
- T-4605b, T-4605c (без виконаного перейменування гейт падатиме на власному коді)
- T-4605e (супровідні згадки в документації)
- T-2500f (загальний глобальний прохід по ESLint — узгодити, щоб правило імені не дублювалося)

# T-2600b · On-page SEO (8/38)

- **Stage**: M5 (phase 30) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-025, T-030, T-032
- **StoryPoints**: 8

## What

Slice 2/5 батьківської T-2600: мета-tags, заголовки, alt-тексти, внутрішня перелінковка, canonical на всіх публічних сторінках (вітрина, послуги, барбери, блог, кабінет-лендінги).

## Why

On-page — найдешевший SEO-ефект; робиться поверх наявних сторінок без нової інфраструктури.

## Sources

- roadmap phase 26 (SEO-джерело)
- web-screens.md (публічні сторінки)

## Done

- [ ] Мета-tags і заголовки за шаблоном на всіх публічних сторінках
- [ ] Canonical і внутрішня перелінковка налаштовані
- [ ] Автотест/CI-перевірка базових on-page-вимог

## dependencies

- T-2600c (контент SEO)

## Implementation plan

Slice: on-page metadata стає перевіреним інваріантом, а прогалини, які ця
перевірка називає, — закритими. П'ять рекламованих публічних сторінок уже
викликають `pageMetadata`, але цього ніхто не перевіряв: `/barbers` мав опис
коротший за мінімум, а три гостьові поверхні (`/account`, `/barber`,
`/widget`) взагалі не мали метаданих — кабінет клієнта, кабінет барбера й
вбудований віджет індексувалися як тонкі копії сайту. Клієнтський layout
барбера не може експортувати `metadata`, тому авторизаційний guard винесено в
окремий клієнтський компонент, а layout лишається серверним.

Paths:
- apps/web/src/app/__tests__/on-page-metadata.test.ts
- apps/web/src/app/barbers/page.tsx
- apps/web/src/app/account/layout.tsx
- apps/web/src/app/barber/layout.tsx
- apps/web/src/app/barber/barber-auth-gate.tsx
- apps/web/src/app/widget/layout.tsx

Checks:
- `npx jest --config apps/web/jest.config.js --runTestsByPath apps/web/src/app/__tests__/on-page-metadata.test.ts`

## Done

- [x] Мета-tags і заголовки за шаблоном на всіх публічних сторінках
- [x] Canonical і внутрішня перелінковка налаштовані
- [x] Автотест/CI-перевірка базових on-page-вимог

## Implementation notes

- apps/web/src/app/__tests__/on-page-metadata.test.ts
- apps/web/src/app/account/layout.tsx
- apps/web/src/app/barber/barber-auth-gate.tsx
- apps/web/src/app/barber/layout.tsx
- apps/web/src/app/widget/layout.tsx

## QA

- `npx jest --config apps/web/jest.config.js --runTestsByPath apps/web/src/app/__tests__/on-page-metadata.test.ts` exit 0

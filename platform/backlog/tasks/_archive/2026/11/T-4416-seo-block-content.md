# T-4416 · SeoBlock-контент сторінок

- **Stage**: M1 (phase 3) · **Tags**: backend, content, seo · **Complexity**: junior · **Depends on**: T-030, T-031
- **StoryPoints**: 3

## What

`SeoBlock` у контент-контексті: редакційний структурований текст для SEO (title, meta-description, h1, FAQ, «вигляд звідти») прив'язаний до контент-сутності (сторінки T-031, послуги T-024, локація T-021) з адмін-екраном редагування і рендером у head/template сторінки.

## Implementation plan

- `apps/api/src/content/domain/seo-block.ts` — SeoBlock у content-моделі, адмін-редагування, валідація довжин.
- `apps/api/src/content/application/get-seo-block.ts` — Рендер meta/h1 у шапку серверної сторінки.
- `apps/api/src/content/application/update-seo-block.ts` — Тест «сторінка без SeoBlock → дефолт з даних сутності».
- `apps/api/src/content/domain/seo-block.spec.ts` — Proves: SeoBlock у content-моделі, адмін-редагування, валідація довжин.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/content/domain/seo-block.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/content/domain/seo-block.spec.ts` exit 0

## Why

SEO-сторінка без мета-полів = запуск чистого HTML-довідника; T-2600a (SEO-аудит) знайде «**title відсутні**» на кожній сторінці.

## Sources

- content README; web-screens.md (SEO); адмін-контент (T-031 флоу публікації)

## Done

- [x] `SeoBlock` у content-моделі, адмін-редагування, валідація довжин
- [x] Рендер meta/h1 у шапку серверної сторінки
- [x] Тест «сторінка без SeoBlock → дефолт з даних сутності»

## Risks

- [x] **Дрейф сутності**: SeoBlock прив'язаний до сутності одним ключем — контракт у `bounded-contexts`

# T-270ad · Multilingual support shop.fade.com.ua

- **Stage**: M6 (phase 40) · **Tags**: frontend, i18n · **Complexity**: middle · **Depends on**: T-270c, T-053r pattern
- **StoryPoints**: 5

## What

Multilingual support for online shop:
- Language switcher (UA/EN/PL/DE)
- i18n framework integration
- Translated product content
- Language detection
- Language persistence
- SEO hreflang tags
- RTL support (as needed)

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — Language switcher works.
- `apps/web/src/lib/analytics/analytics-shop.test.ts` — Proves: Language switcher works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/lib/analytics/analytics-shop.test.ts` exit 0

## Sources

- T-053r (multilingual pattern)
- M6 phase 40 (multinationality)
- i18n best practices

## Done

- [ ] Language switcher works
- [ ] Framework integrated
- [ ] Content translated
- [ ] Detection correct
- [ ] Persistence works
- [ ] Hreflang present
- [ ] RTL support

## Risks

- [ ] **Maintenance**: content must be maintained in all languages

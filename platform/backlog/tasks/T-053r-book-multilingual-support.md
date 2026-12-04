# T-053r · Multilingual support book.fade.com.ua

- **Stage**: M6 (phase 40) · **Tags**: frontend, i18n · **Complexity**: middle · **Depends on**: T-053c
- **StoryPoints**: 5

## What

Multilingual support for quick-booking:
- Language switcher (UA/EN/PL/DE)
- i18n framework integration
- Translated UI content
- Language detection
- Language persistence
- SEO hreflang tags
- RTL support (if needed)

## Implementation plan

- `apps/web/src/app/support/SupportFaq.tsx` — Language switcher works.
- `apps/web/src/app/support/SupportChat.tsx` — Framework integrated.
- `apps/web/src/app/support/SupportHero.tsx` — Content translated.
- `apps/web/src/app/support/__tests__/support.test.tsx` — Proves: Language switcher works.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/support/__tests__/support.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/support/__tests__/support.test.tsx` exit 0

## Sources

- M6 phase 40 (multinationality)
- i18n best practices
- T-4510a (lang attribute)

## Done

- [ ] Language switcher works
- [ ] Framework integrated
- [ ] Content translated
- [ ] Detection is correct
- [ ] Persistence works
- [ ] Hreflang tags present
- [ ] RTL support

## Risks

- [ ] **Maintenance**: content needs to be maintained in all languages

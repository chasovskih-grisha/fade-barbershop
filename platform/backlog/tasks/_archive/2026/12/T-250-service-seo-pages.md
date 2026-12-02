# T-250 · SEO-сторінки послуг /services/{slug}

- **Stage**: M5 (phase 26) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-025 (поля), T-130 (живі слоти)
- **StoryPoints**: 5

## What

SRV-001…009: канонічні сторінки `/services/{slug}` (Schema.org `Service`/`FAQPage`, FAQ з адмінки — T-025), живі слоти і CTA на сторінці; варіанти по локаціях — з фази 9+ (SRV-002); чеклист індексації (SRV-ADM-03).

## Sources

- `SRV-001…009`, `SRV-ADM-01…03`; `22-service-seo-pages.md`; `web-screens.md` §3

## Done

- [ ] Сторінки в індексі; розмітка валідна

## Risks

- [ ] **Schema.org**: валідація структурованих даних; FAQ — з перевіреними питаннями

## Implementation plan

Paths:
- apps/web/src/app/services/[service-slug]/page.tsx
- apps/web/src/app/services/[service-slug]/service-json-ld.ts
- apps/web/src/app/services/__tests__/service-detail-page.test.tsx

Checks:
- pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/services/__tests__/service-detail-page.test.tsx"

## QA

- `pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/services/__tests__/service-detail-page.test.tsx"` exit 0

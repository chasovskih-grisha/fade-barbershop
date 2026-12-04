# T-250 · SEO-сторінки послуг /services/{slug}

- **Stage**: M5 (phase 26) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-025 (поля), T-130 (живі слоти)
- **StoryPoints**: 5

## What

SRV-001…009: канонічні сторінки `/services/{slug}` (Schema.org `Service`/`FAQPage`, FAQ з адмінки — T-025), живі слоти і CTA на сторінці; варіанти по локаціях — з фази 9+ (SRV-002); чеклист індексації (SRV-ADM-03).

## Implementation plan

- `apps/web/src/app/page.tsx` — Сторінки в індексі; розмітка валідна.
- `apps/admin/src/app/page.tsx` — Сторінки в індексі; розмітка валідна.
- `apps/web/src/app/blog/page.tsx` — Сторінки в індексі; розмітка валідна.
- `apps/web/src/app/blog/__tests__/pages.test.tsx` — Proves: Сторінки в індексі; розмітка валідна.

Checks:
- `pnpm --filter @fade/web exec jest apps/web/src/app/blog/__tests__/pages.test.tsx`

## QA

- `pnpm --filter @fade/web exec jest apps/web/src/app/blog/__tests__/pages.test.tsx` exit 0

## Sources

- `SRV-001…009`, `SRV-ADM-01…03`; `22-service-seo-pages.md`; `web-screens.md` §3

## Done

- [ ] Сторінки в індексі; розмітка валідна

## Risks

- [ ] **Schema.org**: валідація структурованих даних; FAQ — з перевіреними питаннями


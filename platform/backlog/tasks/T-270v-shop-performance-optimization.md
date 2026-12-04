# T-270v · Performance optimization shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, performance · **Complexity**: middle · **Depends on**: T-270c, T-053d pattern
- **StoryPoints**: 5

## What

Performance optimization for online shop:
- LCP < 2.5 s (e-commerce target)
- Code splitting
- Lazy loading images
- Critical CSS inline
- CDN integration (media.fade.com.ua)
- Image optimization (WebP/AVIF)
- Caching strategy
- Bundle size optimization

## Implementation plan

- `apps/web/src/lib/analytics/analytics-shop.ts` — LCP < 2.5 s.
- `apps/admin/src/app/barbers/use-barber-performance.ts` — Code splitting working.
- `apps/admin/src/app/barbers/barber-performance-types.ts` — Lazy loading working.
- `apps/admin/src/app/barbers/BarberPerformanceSection.test.tsx` — Proves: LCP < 2.5 s.

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/barbers/BarberPerformanceSection.test.tsx`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/barbers/BarberPerformanceSection.test.tsx` exit 0

## Sources

- T-053d (performance pattern)
- performance best practices
- Core Web Vitals

## Done

- [ ] LCP < 2.5 s
- [ ] Code splitting working
- [ ] Lazy loading working
- [ ] Critical CSS inline
- [ ] CDN working
- [ ] Image optimization working
- [ ] Caching working
- [ ] Bundle optimized

## Risks

- [ ] **Trade-offs**: optimization may complicate maintenance

# T-053d · Performance optimization book.fade.com.ua

- **Stage**: M1 (phase 4) · **Tags**: frontend, performance · **Complexity**: middle · **Depends on**: T-053c
- **StoryPoints**: 5

## What

Performance optimization для quick-booking:
- LCP target < 1.5s on 3G
- JavaScript bundle < 100 KB
- Code splitting by step
- Lazy loading images
- Critical CSS inline
- CDN integration (media.fade.com.ua)
- Image optimization (WebP/AVIF)
- Caching strategy

## Implementation plan

- `apps/web/src/app/account/appointments/book-again.ts` — LCP < 1.5s on 3G.
- `apps/admin/src/app/barbers/use-barber-performance.ts` — Bundle < 100 KB.
- `apps/admin/src/app/barbers/barber-performance-types.ts` — Code splitting працює.
- `apps/admin/src/app/barbers/BarberPerformanceSection.test.tsx` — Proves: LCP < 1.5s on 3G.

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/barbers/BarberPerformanceSection.test.tsx`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/barbers/BarberPerformanceSection.test.tsx` exit 0

## Sources

- T-053 (quick-booking context)
- Core Web Vitals
- performance best practices

## Done

- [ ] LCP < 1.5s on 3G
- [ ] Bundle < 100 KB
- [ ] Code splitting працює
- [ ] Lazy loading працює
- [ ] Critical CSS inline
- [ ] CDN працює
- [ ] Image optimization працює
- [ ] Caching працює

## Risks

- [ ] **Trade-offs**: optimization може ускладнити підтримку

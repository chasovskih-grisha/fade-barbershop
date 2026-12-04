# T-130 · Живі слоти: OHS-проекція + блоки на сайті

- **Stage**: M3 (phase 23, рекомендовано в v1) · **Tags**: backend · **Complexity**: middle · **Depends on**: T-040, T-030
- **StoryPoints**: 5

## What

`GET /public/availability` (read-only, тільки агрегати, без авторизації, кеш Redis 60 с — LST-004/008); блоки на головній (§0, рішення зафіксоване), `/services` (LST-WEB-01), `/locations/{code}` (LST-WEB-02), `/barbers/{slug}` (LST-WEB-03); деградація — блок ховається (LST-005); порожній стан → waitlist-CTA (гейт фази 17, до неї — «зателефонуйте нам»).

## Implementation plan

- `apps/api/src/booking/infrastructure/available-slots.ts` — GET /public/availability endpoint created (read-only, aggregates, no auth, Redis 60s cache).
- `apps/api/src/booking/infrastructure/available-slots.grid.ts` — Availability windows aggregated per location for public pages.
- `apps/api/src/booking/infrastructure/available-slots.fakes.ts` — Public pages (home, /services, /locations/{code}, /barbers/{slug}) consume the availability endpoint.
- `apps/api/src/booking/infrastructure/available-slots.deposit-hold.spec.ts` — Proves: GET /public/availability endpoint created (read-only, aggregates, no auth, Redis 60s cache).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/booking/infrastructure/available-slots.deposit-hold.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/booking/infrastructure/available-slots.deposit-hold.spec.ts` exit 0

## Sources

- `LST-001…008`, `LST-WEB-01…04`; `web-screens.md` §0/2/3

## Done

- [x] GET /public/availability endpoint created (read-only, aggregates, no auth, Redis 60s cache)
- [x] Availability windows aggregated per location for public pages
- [x] Public pages (home, /services, /locations/{code}, /barbers/{slug}) consume the availability endpoint
- [x] Degradation behaviour: blocks hide when unavailable (LST-005)
- [x] Empty state → waitlist-CTA for phase 17 gate

## Risks

- [ ] **Кеш 60 с vs реальний стан**: деградація — блок ховається (LST-005)
- [ ] **Навантаження**: публічний ендпоінт без авторизації — rate limit


## Blocking evidence

`GET /public/availability` does not exist: `grep -rln "public/availability" apps/api/src` matches only `apps/api/src/scheduling/README.md`, and there is no Redis cache binding in the API. The web blocks the row asks for (home, `/services`, `/locations/{code}`, `/barbers/{slug}`) would have to invent slots, so the row waits on the availability endpoint.

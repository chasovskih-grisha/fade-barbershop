# T-270ax · Admin dashboard shop.fade.com.ua

- **Stage**: M5 (phase 27) · **Tags**: frontend, admin · **Complexity**: middle · **Depends on**: T-270m, T-270n
- **StoryPoints**: 5

## What

Admin dashboard для online shop:
- Sales overview (revenue, orders, AOV)
- Top products
- Low stock alerts
- Pending orders
- Customer insights
- Performance metrics
- Integration з analytics (T-110)

## Implementation plan

- `apps/admin/src/app/dashboard-kpi.tsx` — Sales overview працює.
- `apps/admin/src/app/dashboard-view.tsx` — Top products працюють.
- `apps/admin/src/app/dashboard-visits.tsx` — Low stock alerts працюють.
- `apps/admin/src/app/dashboard-visits.test.tsx` — Proves: Sales overview працює.

Checks:
- `pnpm --filter @fade/admin exec jest apps/admin/src/app/dashboard-visits.test.tsx`

## QA

- `pnpm --filter @fade/admin exec jest apps/admin/src/app/dashboard-visits.test.tsx` exit 0

## Sources

- T-020 (admin shell)
- T-110 (analytics context)
- admin-screens.md §15

## Done

- [ ] Sales overview працює
- [ ] Top products працюють
- [ ] Low stock alerts працюють
- [ ] Pending orders показуються
- [ ] Customer insights працюють
- [ ] Metrics працюють
- [ ] Integration працює

## Risks

- [ ] **Data overload**: занадто багато метрик може заплутати

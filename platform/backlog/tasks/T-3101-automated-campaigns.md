# T-3101 · Автоматизовані кампанії

- **Stage**: M6 (phase 40) · **Tags**: backend, marketing, integration · **Complexity**: middle · **Depends on**: T-3100
- **StoryPoints**: 20

## What
Автоматичні кампанії на подіях: запис (confirm/remind 24h/2h/30min), no-show (follow-up), завершення (review request), день народження, win-back (30/60/90 днів), loyalty milestones. Сегментація, A/B Tests, планивання, зупинка/пауза.



## Implementation plan

- `apps/api/src/campaigns/campaigns.module.ts` — Автоматичні кампанії на подіях: запис (confirm/remind 24h/2h/30min), no-show (follow-up), завершення (review request), день народження, win-back (30/60/90 днів), loyalty milestones.
- `apps/api/src/campaigns/domain/campaign.entity.ts` — Автоматичні кампанії на подіях: запис (confirm/remind 24h/2h/30min), no-show (follow-up), завершення (review request), день народження, win-back (30/60/90 днів), loyalty milestones.
- `apps/api/src/campaigns/domain/birthday-campaign.ts` — Автоматичні кампанії на подіях: запис (confirm/remind 24h/2h/30min), no-show (follow-up), завершення (review request), день народження, win-back (30/60/90 днів), loyalty milestones.
- `apps/api/src/campaigns/campaign.spec.ts` — Proves: Автоматичні кампанії на подіях: запис (confirm/remind 24h/2h/30min), no-show (follow-up), завершення (review request), день народження, win-back (30/60/90….

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/campaigns/campaign.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/campaigns/campaign.spec.ts` exit 0

## Why
Збільшує retention і reviews. Знімає ручну роботу адміна. Персоналізація підвищує конверсію.

## Sources
- `docs/campaigns.md`
- campaigns.md, ADR 0005/0016 (порти сповіщень)

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.

# T-4492 · Real-time синхронізація поверхонь

- **Stage**: M6 (phase 40) · **Tags**: backend, realtime, senior-risk · **Complexity**: senior · **Depends on**: T-4206, T-040, T-045, T-083
- **StoryPoints**: 8

## What

Оновлення в реальному часі між поверхнями (веб адміна/кабінет, додатки, календар барбера T-083): чанжений розклад/знижка/статус запису розсинхронізовані без refresh. Підписка через T-4206 (realtime-канал), зі страховкою-поллінгом для падіння, оновлення від подій (T-042/T-045), а не періодичного а нерелевантного запиту.



## Implementation plan

- `apps/api/src/realtime/realtime.module.ts` — Чанги статусів/слотів підтягуються через realtime + поллінг-фallback.
- `apps/api/src/realtime/realtime.module.spec.ts` — Proves: Чанги статусів/слотів підтягуються через realtime + поллінг-фallback.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/realtime/realtime.module.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/realtime/realtime.module.spec.ts` exit 0

## Why

Один бронює час, інший бачить слот зайнятий лише після reload — операційний конфлікт CLT-01.

## Sources

- ADR 0018/0016 (реліз подій); T-4206 (realtime-інфра), T-083, T-045 (вітрина)

## Done

- [ ] Чанги статусів/слотів підтягуються через realtime + поллінг-фallback
- [ ] Продуктивність: no re-render-шторм (батч); метрика затримки
- [ ] Тест на падіння каналу (продовжує через поллінг)

## Risks

- [ ] **Розсинхрон на load-balancer**: валідація стану при команді (не лише відображення) — сервер завжди правда

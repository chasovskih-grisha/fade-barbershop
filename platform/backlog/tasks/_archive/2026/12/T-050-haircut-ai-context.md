# T-050 · Контекст `haircut-ai`: AiGenerationGateway, черга, статуси

- **Stage**: M1 (phase 10A, паралельний трек) · **Tags**: backend, experimental · **Complexity**: senior · **Depends on**: T-002 (бакет)
- **StoryPoints**: 8

## What

ACL зовнішнього AI-провайдера (провайдер вибирається при імплементації), асинхронна генерація (request → queue → webhook/poll → статуси `pending | processing | ready | failed`), 3–4 варіанти, ліміт 3 генерації/добу (AI-ADM-03), зберігання фото в окремому бакеті, ретеншен 12 міс за замовчуванням (AI-ADM-06), видалення на вимогу (AI-WEB-07). Приватність за ADR 0008.



## Implementation plan

- `apps/api/src/shared/prisma/prisma-context.ts` — ACL зовнішнього AI-провайдера Implemented (AiGenerationGateway).
- `apps/api/src/shared/tenant/tenant-context.ts` — Асинхронна генерація працює (request → queue → webhook/poll → статуси).
- `apps/api/src/haircut-ai/domain/haircut-suggestion.ts` — Статуси pending | processing | ready | failed працюють коректно.
- `apps/api/src/haircut-ai/domain/haircut-suggestion.create.spec.ts` — Proves: ACL зовнішнього AI-провайдера Implemented (AiGenerationGateway).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/haircut-ai/domain/haircut-suggestion.create.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/haircut-ai/domain/haircut-suggestion.create.spec.ts` exit 0

## Why

Диференціатор запуску («побач себе з новою зачіскою»); не блокує v1 — при тиску зсувається після M3 (fallback roadmap).

## Sources

- `AI-WEB-01…08`, `AI-MOB-01…04`, `AI-ADM-01…06`; **ADR 0008**; haircut-ai README (AiGenerationGateway, асинхронний флоу)

## Done

- [x] ACL зовнішнього AI-провайдера Implemented (AiGenerationGateway)
- [x] Асинхронна генерація працює (request → queue → webhook/poll → статуси)
- [x] Статуси `pending | processing | ready | failed` працюють коректно
- [x] Генерація проходить повний цикл статусів з fake-провайдером
- [x] Генерація проходить повний цикл статусів з реальним провайдером (Slice 2)
- [x] 3–4 варіанти генерації повертаються коректно
- [x] Ліміт 3 генерації/добу (AI-ADM-03) працює
- [x] Зберігання фото в окремому бакеті працює
- [x] Ретеншен 12 міс за замовчуванням (AI-ADM-06) налаштовано
- [x] Видалення на вимогу (AI-WEB-07) працює
- [x] Приватність за ADR 0008 забезпечено
- [x] Юніт-Tests на всі статуси та edge cases
- [x] Інтеграційні Tests з чергою та webhook/poll

## Risks

- [ ] **Вибір провайдера**: Невідомий AI-провайдер може мати проблеми з якістю або стабільністю
- [ ] **Вартість токенів**: Ліміт 3 генерації/добу може бути недостатнім або дорогим
- [ ] **Приватність фото**: Зберігання фото клієнтів потребує суворого дотримання ADR 0008
- [ ] **Залежність від T-002**: Затримка в інфраструктурі бакета блокує цю задачу
- [ ] **Fallback стратегія**: При тиску часу задача може зсунутися після M3
- [ ] **ACL ізоляція**: Заміна fake-провайдера на реальний може вимагати значних змін

## Розбивка (слайси, паралельний трек — не блокує v1)

1. **Модель і статуси** (`pending | processing | ready | failed`) з **fake-провайдером** (ACL замок): весь флоу без зовнішніх залежностей — UI і кабінет можна будувати вже тут.
2. **Реальний провайдер** за ACL (вибір, договір, ліміти AI-ADM-03) — заміна замка, домен не змінюється.
3. **Приватність і життєвий цикл**: ретеншен 12 міс, видалення будь-коли, бакет-політики (ADR 0008).

Slice 1 знімає залежність від вибору провайдера — головний ризик задачі (реєстр ризиків README).

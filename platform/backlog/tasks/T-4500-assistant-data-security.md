# T-4500 · Асистент: безпека даних діалогу

- **Stage**: M7 (phase 28) · **Tags**: backend, security, experimental · **Complexity**: middle · **Depends on**: T-280
- **StoryPoints**: 5

## What

CW надався токенів у діалогах асистента (T-280): жодні персональні дані (телефон, адреси, платіжі) не передаються в LLM без мінімізації (маска) і згоди; журнал діалогів зберігається з політикою TTL (T-4490), відкликання (Delete діалог) працює, інструменти виконують тільки дозволені доменні use cases через ACL (ADR 0020).



## Implementation plan

- `apps/api/src/shared/security/security-headers.ts` — Маскування/мінімізація PII перед LLM; журнал без сирих даних.
- `apps/api/src/assistants/domain/assistant-conversation.ts` — Видалення діалогу Implemented (правова вимога).
- `apps/api/src/notifications/application/security-alert.ts` — ACL-перевірка інструментів у класифікації (тест негативного наміру).
- `apps/api/src/assistants/domain/assistant-conversation.spec.ts` — Proves: Маскування/мінімізація PII перед LLM; журнал без сирих даних.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/assistants/domain/assistant-conversation.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/assistants/domain/assistant-conversation.spec.ts` exit 0

## Why

Асистент без security-шару = дамба для персональних даних у промпт; це експериментальна поверхня, ризик критичний.

## Sources

- ADR 0020; security-hardening.md; T-280 (ядро асистента), T-4490 (утримання)

## Done

- [ ] Маскування/мінімізація PII перед LLM; журнал без сирих даних
- [ ] Видалення діалогу Implemented (правова вимога)
- [ ] ACL-перевірка інструментів у класифікації (тест негативного наміру)

## Risks

- [ ] **Витік у промпт**: правило анонімізації — єдиний шлях (none «сирого» вайт-ліста, крім оператора)

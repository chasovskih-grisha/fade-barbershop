# T-4503 · Асистент: передача людині (handoff)

- **Stage**: M7 (phase 28) · **Tags**: backend, assistant, messaging · **Complexity**: middle · **Depends on**: T-281, T-081
- **StoryPoints**: 5

## What

Правило передачі діалогу асистента оператору/чат (T-081): при недосягненні мети, відмові або конфлікті — сесія переходить у чергу людей з контекстом (намір, історія мінімізована), стан «опрацьовує оператор», повернення в асистента неможливе без нового контексту. Завершення індикатор «консьєрж ↔ людина».



## Implementation plan

- `apps/api/src/assistants/domain/assistant-conversation.ts` — Роботана передача (умова/стан/черга/контекст) без втрати.
- `apps/api/src/scheduling/application/ai-booking-assistant.use-case.ts` — Індикація «людина» у UI; повернення в бот заборонено.
- `apps/api/src/assistants/domain/assistant-conversation.spec.ts` — Proves: Роботана передача (умова/стан/черга/контекст) без втрати.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/assistants/domain/assistant-conversation.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/assistants/domain/assistant-conversation.spec.ts` exit 0

## Why

Асистент обов'язково буде неправим; без прозорого handoff це «обслуговуваний бо в темпі» — втрата довіри.

## Sources

- ADR 0020; messaging README; T-281 (оркестратор), T-081 (чат), T-4501 (мобільний консьєрж)

## Done

- [ ] Роботана передача (умова/стан/черга/контекст) без втрати
- [ ] Індикація «людина» у UI; повернення в бот заборонено
- [ ] Юніт-тест на переповнення черги (райліміту операторів)

## Risks

- [ ] **Клубок черги**: асистент у вечірні години без оператора — режим «очікує», не «мовчить» (SLA-таймаути)

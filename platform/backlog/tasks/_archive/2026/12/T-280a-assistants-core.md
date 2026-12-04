# T-280a · Ядро асистентів (Slice 1/4)

- **Stage**: M7 (phase 28) · **Tags**: backend, experimental · **Complexity**: middle · **Depends on**: T-042
- **StoryPoints**: 4

## What

Slice 1/4 батьківської T-280: **доменні абстракції мульти-агентного шару** (ADR 0020), на які спираються всі наступні слайси, — сутності `AgentMessage` (ролі: клієнт/консьєрж/аналітик/опс), стан діалогу (`ConversationState`), обмеження довжини/форми повідомлень, метадані `AgentTurn` (час, намір-кандидат, джерело каналу). Без CRUD «співробітників-асистентів» — це була вимога чужої фази 17, не T-280; поняття «асистент» тут — роль агента в діалозі, не працівник.



## Implementation plan

- `apps/api/src/assistants/infrastructure/assistants.module.ts` — Доменні типи AgentMessage/ConversationState/AgentTurn з юніт-тестами.
- `apps/api/src/assistants/domain/assistant-conversation.ts` — Обмеження форми повідомлень валідуються (довжина, ролі, канал-джерело).
- `apps/api/src/scheduling/application/ai-booking-assistant.use-case.ts` — Tests на ідемпотентність обробки повідомлень (патерн ADR 0009/0016).
- `apps/api/src/assistants/domain/assistant-conversation.spec.ts` — Proves: Доменні типи AgentMessage/ConversationState/AgentTurn з юніт-тестами.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/assistants/domain/assistant-conversation.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/assistants/domain/assistant-conversation.spec.ts` exit 0

## Why

Оркестратор і ACL (слайси 3–4) повинні оперувати стабільним доменним API діалогу; без ядра слайси 2–4 ставляться на «сирий» scaffold і дублюють угоди про форму повідомлень.

## Sources

- ADR 0020; AC `24-assistants.md` (ASSIST-001…003, ASSIST-006)
- engineering-principles.md (шарність контекстів, порти/fake)

## Done

- [ ] Доменні типи `AgentMessage`/`ConversationState`/`AgentTurn` з юніт-тестами
- [ ] Обмеження форми повідомлень валідуються (довжина, ролі, канал-джерело)
- [ ] Tests на ідемпотентність обробки повідомлень (патерн ADR 0009/0016)

## dependencies

- T-280b (контекст + агрегат + журнал — наступний Slice)

## Risks

- [ ] **Дрейф сутностей**: без еталону інші слайси вводять власні формати повідомлень — Done-гейтом фіксує контракт типу

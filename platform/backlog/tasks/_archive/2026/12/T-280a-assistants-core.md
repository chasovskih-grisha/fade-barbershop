# T-280a · Ядро асистентів (Slice 1/4)

- **Stage**: M7 (phase 28) · **Tags**: backend, experimental · **Complexity**: middle · **Depends on**: T-042
- **StoryPoints**: 4

## What

Slice 1/4 батьківської T-280: **доменні абстракції мульти-агентного шару** (ADR 0020), на які спираються всі наступні слайси, — сутності `AgentMessage` (ролі: клієнт/консьєрж/аналітик/опс), стан діалогу (`ConversationState`), обмеження довжини/форми повідомлень, метадані `AgentTurn` (час, намір-кандидат, джерело каналу). Без CRUD «співробітників-асистентів» — це була вимога чужої фази 17, не T-280; поняття «асистент» тут — роль агента в діалозі, не працівник.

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

## Implementation plan

Paths:
- apps/api/src/assistants/domain/agent-message.ts
- apps/api/src/assistants/domain/conversation-state.ts
- apps/api/src/assistants/domain/agent-turn.ts
- apps/api/src/assistants/domain/agent-message.spec.ts
- apps/api/src/assistants/domain/conversation-state.spec.ts
- apps/api/src/assistants/domain/agent-turn.spec.ts

Checks:
- pnpm --filter @fade/api exec jest --runTestsByPath "$PWD/apps/api/src/assistants/domain/agent-message.spec.ts" "$PWD/apps/api/src/assistants/domain/conversation-state.spec.ts" "$PWD/apps/api/src/assistants/domain/agent-turn.spec.ts"

## QA

- `pnpm --filter @fade/api exec jest --runTestsByPath "$PWD/apps/api/src/assistants/domain/agent-message.spec.ts" "$PWD/apps/api/src/assistants/domain/conversation-state.spec.ts" "$PWD/apps/api/src/assistants/domain/agent-turn.spec.ts"` exit 0

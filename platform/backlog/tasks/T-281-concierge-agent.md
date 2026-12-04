# T-281 · ConciergeAgent: запис, перенос, скасування через чат

- **Stage**: M7 (phase 28) · **Tags**: backend, experimental · **Complexity**: senior · **Depends on**: T-280, T-041, T-081
- **StoryPoints**: 8

## What

Клієнтський агент у web-кабінеті і mobile-чаті: природно-мовний запис, перенос і скасування своїх візитів через стандартні use cases (`SchedulingBook`/`reschedule`/`cancel`) — та сама доступність, знижки, депозит і політика скасування (PAY-ADM-09), що у звичайному флоу. Підтвердження до дії (ASSIST-006). Читає історію клієнта через порт `crm`. Проактивні підказки: нагадування, лояльність, запрошення до відгуку (ASSIST-MOB-02).

## Implementation plan

- `apps/api/src/assistants/domain/agent-log.ts` — Запис через чат створює Appointment стандартним use case з підтвердженням (ASSIST-WEB-01).
- `apps/api/src/assistants/domain/agent-turn.ts` — Перенос/скасування через чат з тією самою політикою і підтвердженням (ASSIST-WEB-02).
- `apps/api/src/assistants/domain/agent-message.ts` — Проактивні підказки на подіях (ASSIST-MOB-02); e2e GWT-Scenario «чат-запис».
- `apps/api/src/assistants/domain/agent-log.spec.ts` — Proves: Запис через чат створює Appointment стандартним use case з підтвердженням (ASSIST-WEB-01).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/assistants/domain/agent-log.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/assistants/domain/agent-log.spec.ts` exit 0

## Sources

- AC `24-assistants.md` (ASSIST-WEB-01/02, ASSIST-MOB-01/02), booking-flow.md (сценарії запису), ADR 0020

## Done

- [ ] Запис через чат створює `Appointment` стандартним use case з підтвердженням (ASSIST-WEB-01)
- [ ] Перенос/скасування через чат з тією самою політикою і підтвердженням (ASSIST-WEB-02)
- [ ] Проактивні підказки на подіях (ASSIST-MOB-02); e2e GWT-Scenario «чат-запис»

## Risks

- [ ] **Міграції**: зміна схеми ламає існуючі дані — migration з backfill-планом
- [ ] **Події домену**: підписки ідемпотентні (патерн ADR 0009/0016)

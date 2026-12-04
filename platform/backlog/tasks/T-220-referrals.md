# T-220 · Рефералка: атрибуція, referral-знижка, винагорода

- **Stage**: M4 (phase 21) · **Tags**: backend · **Complexity**: middle · **Depends on**: T-062, T-152
- **StoryPoints**: 5

## What

ADR 0014: персональний код/посилання (`web/r/{code}` + deep link); атрибуція `ReferredBy` (вже в T-062); реферал — автоматична referral-знижка на перший візит (заміщує «Перший візит»); запрошувач — винагорода **після `AppointmentCompleted` друга** (referral-знижка на 90 днів); анти-аб'юз: один друг = одна нагорода, огляд підозрілих, анулювання з логом; воронка referral vs органіка (RFR-ADM-04).

## Implementation plan

- `apps/api/src/referrals/referrals.module.ts` — Атрибуція → знижка реферала → винагорода після візиту.
- `apps/api/src/referrals/domain/referral-state.ts` — Анти-аб'юз огляд працює.
- `apps/api/src/referrals/domain/referral-events.ts` — Анти-аб'юз огляд працює.
- `apps/api/src/referrals/referral.spec.ts` — Proves: Атрибуція → знижка реферала → винагорода після візиту.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/referrals/referral.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/referrals/referral.spec.ts` exit 0

## Sources

- `RFR-001…008` + поверхні; **ADR 0014**; `docs/referrals.md`

## Done

- [ ] Атрибуція → знижка реферала → винагорода після візиту
- [ ] Анти-аб'юз огляд працює

## Risks

- [ ] **Атрибуція в crm**: винагорода лише після завершення візита друга (анти-фрод)


# T-090 · `AgreedPrice` + `AppliedDiscounts` при записі

- **Stage**: M2 (phase 8) · **Tags**: backend, high-risk · **Complexity**: senior · **Depends on**: T-042, T-024
- **StoryPoints**: 10

## What

Снепшот ціни на записі (ADR 0006): `AgreedPrice` з каталогу локації; застосування знижок при записі (ADR 0007, DSC-001): `DiscountCalculator` (клієнт + слот + послуга + промокод → `AppliedDiscounts`), стек VIP+промокод з капом 30% (DSC-003), `FinalPrice` ≥ 0 (DSC-004). Компонент розбивки FinalPrice (DSC-006) у флоу і на екрані оплати; промокод-поле з миттєвою валідацією (DSC-WEB-01…03). Гейт фази 13 (T-152) — механізм готовий тут, правила адмінки — там.

## Implementation plan

- `apps/api/src/discounts-admin/discounts-admin.service.ts` — Снепшот ціни каталогу на записі (ADR 0006) працює коректно.
- `apps/api/src/discounts-admin/discounts-admin.controller.ts` — Розбивка «базова → FinalPrice» без знижок працює.
- `apps/api/src/discounts/domain/discount-rules.ts` — DiscountCalculator застосовує знижки при записі (клієнт + слот + послуга + промокод → AppliedDiscounts).
- `apps/api/src/discounts/domain/price-breakdown.spec.ts` — Proves: Снепшот ціни каталогу на записі (ADR 0006) працює коректно.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/discounts/domain/price-breakdown.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/discounts/domain/price-breakdown.spec.ts` exit 0

## Sources

- **ADR 0006/0007**; `DSC-001…006`, `DSC-WEB-01…03`; README `discounts`/`billing`
- Scenario екрана 5: `booking-flow-tests.md` (кап + округлення депозиту разом)

## Done

- [ ] Снепшот ціни каталогу на записі (ADR 0006) працює коректно
- [ ] Розбивка «базова → FinalPrice» без знижок працює
- [ ] `DiscountCalculator` застосовує знижки при записі (клієнт + слот + послуга + промокод → `AppliedDiscounts`)
- [ ] Стек VIP+промокод з капом 30% (DSC-003) працює коректно
- [ ] `FinalPrice` ≥ 0 (DSC-004) у всіх випадках
- [ ] Компонент розбивки FinalPrice (DSC-006) працює у флоу і на екрані оплати
- [ ] Промокод-поле з миттєвою валідацією (DSC-WEB-01…03) працює
- [ ] Зміна цін/правил не впливає на існуючі записи (снепшот працює)
- [ ] Юніт-Tests на всі edge cases (кап, стек, 100% знижка, негативні ціни)
- [ ] Інтеграційні Tests з депозитною математикою (округлення 10 грн, PAY-ADM-09)

## Risks

- [ ] **complexity розрахунків**: Множення знижок + кап може Create складні edge cases
- [ ] **Консистенція снепшотів**: Ризик несинхронізації між `AgreedPrice` та `AppliedDiscounts`
- [ ] **100% знижки**: FinalPrice = 0 без чека (PAY-003) може Create бухгалтерські проблеми
- [ ] **Залежність від T-042/T-024**: Затримка в цих задачах блокує критичний шлях billing
- [ ] **Промокод-валідація**: Можливі проблеми з дублюванням або зловживанням промокодами

## Розбивка (слайси, критичний шлях M2)

1. **`AgreedPrice`** *(junior+middle)* — снепшот ціни каталогу на записі (ADR 0006), розбивка «базова → FinalPrice» без знижок. Junior-частина: CRUD і снепшот; middle: розібратись, що снепшот у момент запису, а не читання (ADR 0006).
2. **`DiscountCalculator` + `AppliedDiscounts`** *(senior)* — застосування при записі, стек VIP+промокод і кап 30% (DSC-003), снепшот знижок (ADR 0007). **Senior-ядро**: грошова математика в Decimal, граничні випадки (кап, стек, 100%, негативні ціни), Tests на всі edge cases DSC.
3. **Промокод-поле** *(middle, frontend)* (DSC-WEB-01…03) і **депозитна математика** *(middle)* (округлення 10 грн, PAY-ADM-09) — разом з T-091.

Slice 1 можна починати ще в M1 (ціни з T-024 вже є) — депозитний флоу тоді стартує без очікування знижок. Senior-навантаження зосереджене в слайсі 2 — його не дробити далі.
